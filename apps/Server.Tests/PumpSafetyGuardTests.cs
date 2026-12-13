using ClientServer.Contracts;
using ClientServer.Services;
using Microsoft.Extensions.Options;

namespace Server.Tests;

public sealed class PumpSafetyGuardTests
{
    [Fact]
    public void MissingTelemetryBlocksPumpStart()
    {
        var guard = CreateGuard();

        var decision = guard.ValidateStart(1, 1000);

        Assert.False(decision.Allowed);
        Assert.Equal(0, decision.DurationMs);
        Assert.Equal("Brak telemetrii. Pompa pozostaje wyłączona w trybie bezpiecznym.", decision.RejectionReason);
    }

    [Fact]
    public void StaleTelemetryBlocksPumpStart()
    {
        var guard = CreateGuard();
        var telemetry = CreateTelemetry(DateTime.UtcNow.AddMinutes(-2), waterLevelCm: 10);

        var decision = guard.ValidateStart(1, 1000, telemetry);

        Assert.False(decision.Allowed);
        Assert.Equal(0, decision.DurationMs);
        Assert.Equal("Telemetria poziomu wody jest nieaktualna. Pompa pozostaje wyłączona.", decision.RejectionReason);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    public void NonPositiveDurationIsRejected(int requestedDurationMs)
    {
        var guard = CreateGuard();

        var decision = guard.ValidateStart(1, requestedDurationMs, CreateTelemetry(DateTime.UtcNow, 10));

        Assert.False(decision.Allowed);
        Assert.Equal(0, decision.DurationMs);
        Assert.Equal("Czas pracy pompy musi być większy od zera.", decision.RejectionReason);
    }

    [Theory]
    [InlineData(2, false)]
    [InlineData(3, true)]
    public void WaterLevelMustBeAboveConfiguredThreshold(int waterLevelCm, bool expectedAllowed)
    {
        var guard = CreateGuard();

        var decision = guard.ValidateStart(1, 1000, CreateTelemetry(DateTime.UtcNow, waterLevelCm));

        Assert.Equal(expectedAllowed, decision.Allowed);
        Assert.Equal(
            expectedAllowed ? null : "Poziom wody jest zbyt niski. Uruchomienie pompy zostało zablokowane.",
            decision.RejectionReason);
    }

    private static PumpSafetyGuard CreateGuard()
    {
        return new PumpSafetyGuard(
            new ControllerStateStore(),
            Options.Create(new IoTControllerOptions
            {
                LowWaterThresholdCm = 2,
                MaxPumpRunSeconds = 3,
                MaxTelemetryAgeSeconds = 30
            }));
    }

    private static ControllerTelemetryDto CreateTelemetry(DateTime timestampUtc, int waterLevelCm)
    {
        return new ControllerTelemetryDto(
            "sensor-1",
            20,
            22,
            50,
            waterLevelCm,
            false,
            false,
            timestampUtc,
            1,
            "Idle",
            null,
            null,
            timestampUtc);
    }
}
