import Toybox.Lang;

enum RestAlert {
    REST_ALERT_NONE,
    REST_ALERT_SOON,
    REST_ALERT_OVER
}

// Stopwatch for the rest between sets. It keeps counting after the default rest.
// Times are milliseconds from System.getTimer().
class RestTimer {
    const WARNING_SECONDS = 10;

    public var targetSeconds as Number = 0;
    private var _startedAt as Number? = null;
    private var _lastAlert as RestAlert = REST_ALERT_NONE;

    function start(now as Number, seconds as Number) as Void {
        _startedAt = now;
        targetSeconds = seconds;
        _lastAlert = REST_ALERT_NONE;
    }

    function stop() as Void {
        _startedAt = null;
    }

    // null when no rest is running
    function elapsedSeconds(now as Number) as Number? {
        var startedAt = _startedAt;
        return startedAt == null ? null : (now - startedAt) / 1000;
    }

    // Returns each alert once, when it becomes due
    function takeAlert(now as Number) as RestAlert {
        var elapsed = elapsedSeconds(now);
        if (elapsed == null || _lastAlert == REST_ALERT_OVER) {
            return REST_ALERT_NONE;
        }
        if (elapsed >= targetSeconds) {
            _lastAlert = REST_ALERT_OVER;
            return REST_ALERT_OVER;
        }
        if (elapsed >= targetSeconds - WARNING_SECONDS && _lastAlert == REST_ALERT_NONE) {
            _lastAlert = REST_ALERT_SOON;
            return REST_ALERT_SOON;
        }
        return REST_ALERT_NONE;
    }
}
