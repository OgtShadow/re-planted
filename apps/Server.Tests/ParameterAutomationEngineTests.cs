using ClientServer.Contracts;
using ClientServer.Services;

namespace Server.Tests;

public sealed class ParameterAutomationEngineTests
{
    [Theory]
    [InlineData(400)]
    [InlineData(700)]
    public void HumidityRangeIncludesItsMinimumAndMaximum(int humidityReading)
    {
        var now = DateTime.UtcNow;
        var topology = CreateTopology();
        var telemetry = CreateTelemetry(now, humidityReading, ["humidity"]);

        var result = new ParameterAutomationEngine().Evaluate(
            topology,
            telemetry,
            now,
            now,
            new Dictionary<int, DateOnly>(),
            fallbackDurationSeconds: 2,
            maximumDurationSeconds: 30);

        Assert.Empty(result.Actions);
        Assert.Empty(result.OutOfRangeKeys);
        Assert.Empty(result.UnhandledRanges);
    }

    [Fact]
    public void MissingTelemetryFieldDoesNotTriggerAutomation()
    {
        var now = DateTime.UtcNow;
        var topology = CreateTopology();
        var telemetry = CreateTelemetry(now, 100, ["temperature"]);

        var result = new ParameterAutomationEngine().Evaluate(
            topology,
            telemetry,
            now,
            now,
            new Dictionary<int, DateOnly>(),
            fallbackDurationSeconds: 2,
            maximumDurationSeconds: 30);

        Assert.Empty(result.Actions);
        Assert.Empty(result.OutOfRangeKeys);
    }

    [Fact]
    public void InvalidHumidityRangeDoesNotTriggerAutomation()
    {
        var now = DateTime.UtcNow;
        var topology = CreateTopology(humidityMin: 70, humidityMax: 40);
        var telemetry = CreateTelemetry(now, 100, ["humidity"]);

        var result = new ParameterAutomationEngine().Evaluate(
            topology,
            telemetry,
            now,
            now,
            new Dictionary<int, DateOnly>(),
            fallbackDurationSeconds: 2,
            maximumDurationSeconds: 30);

        Assert.Empty(result.Actions);
        Assert.Empty(result.OutOfRangeKeys);
    }

    private static ControllerTopologyDto CreateTopology(int humidityMin = 40, int humidityMax = 70)
    {
        return new ControllerTopologyDto(
            1,
            DateTime.UtcNow,
            [
                new ControllerPlantDto(
                    10,
                    "Monstera",
                    "Monstera deliciosa",
                    new ControllerPlantParametersDto(3, humidityMin, humidityMax, 8, 18, 28),
                    [
                        new ControllerDeviceDto(30, "Sensor", "sensor", "", ["humidity"], "sensor-1", "", 0, true),
                        new ControllerDeviceDto(40, "Pump", "actuator", "humidity", [], "pump-1", "increase", 5, true)
                    ])
            ]);
    }

    private static ControllerTelemetryDto CreateTelemetry(
        DateTime timestampUtc,
        int humidity,
        IReadOnlyList<string> availableSensorFields)
    {
        return new ControllerTelemetryDto(
            "sensor-1",
            500,
            220,
            humidity,
            10,
            false,
            false,
            timestampUtc,
            1,
            "Idle",
            null,
            null,
            timestampUtc,
            availableSensorFields);
    }
}
