
/*
 * Bitcoin-Limitalarm
 * Alarmkern – Version 1.0
 *
 * above: Warnung bei 95 % des Limits
 * below: Warnung bei 105 % des Limits
 */

(function (global) {
    "use strict";

    function create(settings, onAlarm) {

        settings = settings || {};

        var currency = String(
            settings.currency || "EUR"
        ).toUpperCase();

        var direction = String(
            settings.direction || "above"
        ).toLowerCase();

        var limit = Number(settings.limit);

        if (currency !== "EUR" && currency !== "USD") {
            throw new Error("Ungültige Währung");
        }

        if (direction !== "above" && direction !== "below") {
            throw new Error("Ungültige Richtung");
        }

        if (!Number.isFinite(limit) || limit <= 0) {
            throw new Error("Ungültiges Limit");
        }

        if (typeof onAlarm !== "function") {
            onAlarm = function () {};
        }

        var warningPrice = direction === "above"
            ? limit * 0.95
            : limit * 1.05;

        var armed = true;
        var triggered = false;

        function check(currentPrice) {

            currentPrice = Number(currentPrice);

            if (!Number.isFinite(currentPrice) ||
                currentPrice <= 0) {
                return false;
            }

            if (!armed) {

                var safeAgain = direction === "above"
                    ? currentPrice < warningPrice
                    : currentPrice > warningPrice;

                if (safeAgain) {
                    armed = true;
                    triggered = false;
                }

                return false;
            }

            var reached = direction === "above"
                ? currentPrice >= warningPrice
                : currentPrice <= warningPrice;

            if (!reached) {
                return false;
            }

            armed = false;
            triggered = true;

            onAlarm({
                currency: currency,
                direction: direction,
                limit: limit,
                warningPrice: warningPrice,
                currentPrice: currentPrice,
                triggeredAt: new Date()
            });

            return true;
        }

        return {
            check: check,

            reset: function () {
                armed = true;
                triggered = false;
            },

            isArmed: function () {
                return armed;
            },

            hasTriggered: function () {
                return triggered;
            },

            getSettings: function () {
                return {
                    currency: currency,
                    direction: direction,
                    limit: limit,
                    warningPrice: warningPrice
                };
            }
        };
    }

    global.BitcoinLimitAlarm = {
        create: create
    };

})(window);
