import Toybox.Graphics;
import Toybox.Lang;
import Toybox.Sensor;
import Toybox.System;
import Toybox.Timer;
import Toybox.WatchUi;

class WorkoutView extends WatchUi.View {
    private const GAP = 8;

    private var _workout as Workout;
    private var _timer as Timer.Timer = new Timer.Timer();
    private var _width as Number = 0;
    private var _height as Number = 0;

    function initialize(workout as Workout) {
        View.initialize();
        _workout = workout;
        Sensor.setEnabledSensors([Sensor.SENSOR_HEARTRATE] as Array<Sensor.SensorType>);
        // Runs until stop(), also while the finish question is on screen, so no rest alert is missed
        _timer.start(method(:onSecond), 1000, true);
    }

    function stop() as Void {
        _timer.stop();
        Sensor.setEnabledSensors([] as Array<Sensor.SensorType>);
    }

    function onLayout(dc as Graphics.Dc) as Void {
        _width = dc.getWidth();
        _height = dc.getHeight();
    }

    function onSecond() as Void {
        _workout.addHeartRate(Sensor.getInfo().heartRate);
        var alert = _workout.rest.takeAlert(System.getTimer());
        if (alert == REST_ALERT_SOON) {
            Vibration.restEndsSoon();
        } else if (alert == REST_ALERT_OVER) {
            Vibration.restOver();
        }
        WatchUi.requestUpdate();
    }

    // The set whose circle is nearest to a tap, or null when the tap is outside both rows
    function setAt(x as Number, y as Number) as Number? {
        var sets = _workout.exercise().sets;
        var nearest = null;
        var best = 0;
        for (var i = 0; i < sets.size(); i++) {
            var circle = circleFor(i);
            var dx = x - circle[0];
            var dy = y - circle[1];
            var reach = circle[2] + GAP * 2;
            var distance = dx * dx + dy * dy;
            if (distance <= reach * reach && (nearest == null || distance < best)) {
                nearest = i;
                best = distance;
            }
        }
        return nearest;
    }

    // Centre x, centre y and radius of a set's circle. Warm-ups have their own smaller row.
    private function circleFor(setIndex as Number) as [Number, Number, Number] {
        var sets = _workout.exercise().sets;
        var isWarmup = sets[setIndex].isWarmup;
        var count = 0;
        var position = 0;
        for (var i = 0; i < sets.size(); i++) {
            if (sets[i].isWarmup == isWarmup) {
                if (i < setIndex) {
                    position++;
                }
                count++;
            }
        }
        var hasWarmups = sets[0].isWarmup;
        var radius = isWarmup ? _width * 7 / 100 : _width * 10 / 100;
        var widest = (_width * 92 / 100 - GAP * (count - 1)) / count / 2;
        if (radius > widest) {
            radius = widest;
        }
        var gap = isWarmup ? GAP * 3 : GAP * 2;
        if (count * (2 * radius + gap) - gap > _width * 92 / 100) {
            gap = GAP;
        }
        var step = 2 * radius + gap;
        var x = _width / 2 + position * step - (count - 1) * step / 2;
        var y = isWarmup ? _height * 47 / 100 : _height * (hasWarmups ? 65 : 57) / 100;
        return [x, y, radius];
    }

    function onUpdate(dc as Graphics.Dc) as Void {
        if (_workout.isFinished()) {
            Summary.draw(dc, _workout);
            return;
        }
        var h = _height;
        var exercise = _workout.exercise();
        var set = exercise.currentSet();
        Draw.clear(dc);
        drawHeader(dc, h * 8 / 100);
        Draw.text(dc, h * 17 / 100, exercise.name, Graphics.COLOR_WHITE, 1);
        Draw.text(dc, h * 27 / 100, Format.weight(exercise.equipment, set.weight), Graphics.COLOR_WHITE, 0);
        if (exercise.equipment == EQUIPMENT_BAR) {
            Draw.text(dc, h * 36 / 100, Format.platesPerSide(set.weight), Draw.MUTED, 3);
        }
        for (var i = 0; i < exercise.sets.size(); i++) {
            drawSet(dc, exercise.sets[i], circleFor(i));
        }
        drawRest(dc, exercise);
    }

    private function drawHeader(dc as Graphics.Dc, y as Number) as Void {
        var heartRate = _workout.heartRate;
        var cx = _width / 2;
        var left = Graphics.TEXT_JUSTIFY_LEFT | Graphics.TEXT_JUSTIFY_VCENTER;
        var right = Graphics.TEXT_JUSTIFY_RIGHT | Graphics.TEXT_JUSTIFY_VCENTER;
        dc.setColor(Draw.MUTED, Graphics.COLOR_TRANSPARENT);
        dc.drawText(cx - 16, y, Graphics.FONT_XTINY,
            (_workout.index + 1) + "/" + _workout.exercises.size(), right);
        dc.drawText(cx + 34, y, Graphics.FONT_XTINY, heartRate == null ? "--" : heartRate.toString(), left);
        Draw.heart(dc, cx + 16, y - 3, 6);
    }

    private function drawSet(dc as Graphics.Dc, set as WorkoutSet, circle as [Number, Number, Number]) as Void {
        var reps = set.reps;
        var color = Draw.MUTED;
        if (reps == null) {
            dc.setColor(Draw.MUTED, Graphics.COLOR_TRANSPARENT);
            dc.setPenWidth(3);
            dc.drawCircle(circle[0], circle[1], circle[2] - 2);
        } else {
            var hit = reps >= set.targetReps;
            dc.setColor(hit ? Draw.DONE : Draw.MISSED, Graphics.COLOR_TRANSPARENT);
            dc.fillCircle(circle[0], circle[1], circle[2]);
            color = hit ? Graphics.COLOR_WHITE : Graphics.COLOR_BLACK;
        }
        dc.setColor(color, Graphics.COLOR_TRANSPARENT);
        dc.drawText(circle[0], circle[1], set.isWarmup ? Graphics.FONT_XTINY : Graphics.FONT_SMALL,
            (reps == null ? set.targetReps : reps).toString(), Draw.CENTER);
    }

    private function drawRest(dc as Graphics.Dc, exercise as Exercise) as Void {
        var rest = _workout.rest;
        var elapsed = rest.elapsedSeconds(System.getTimer());
        if (elapsed != null) {
            var color = Graphics.COLOR_WHITE;
            if (elapsed >= rest.targetSeconds) {
                color = 0x4CD07D;
            } else if (elapsed >= rest.targetSeconds - rest.WARNING_SECONDS) {
                color = Draw.MISSED;
            }
            dc.setColor(color, Graphics.COLOR_TRANSPARENT);
            dc.drawText(_width / 2, _height * 84 / 100, Graphics.FONT_NUMBER_MILD, Format.clock(elapsed), Draw.CENTER);
        }
        var hint = "";
        if (exercise.isComplete()) {
            // To the next exercise, or to the finish question after the last one
            hint = "Swipe up";
        } else if (elapsed != null) {
            hint = "of " + Format.clock(rest.targetSeconds);
        }
        Draw.text(dc, _height * 94 / 100, hint, Draw.MUTED, 3);
    }
}

class WorkoutDelegate extends WatchUi.BehaviorDelegate {
    private var _workout as Workout;
    private var _view as WorkoutView;

    function initialize(workout as Workout, view as WorkoutView) {
        BehaviorDelegate.initialize();
        _workout = workout;
        _view = view;
    }

    function onTap(event as WatchUi.ClickEvent) as Boolean {
        if (_workout.isFinished()) {
            return true;
        }
        var at = event.getCoordinates();
        var setIndex = _view.setAt(at[0], at[1]);
        if (setIndex != null) {
            _workout.tapSet(setIndex, System.getTimer());
            WatchUi.requestUpdate();
        }
        return true;
    }

    function onNextPage() as Boolean {
        if (_workout.isFinished()) {
            return true;
        }
        if (_workout.move(1)) {
            WatchUi.requestUpdate();
        } else {
            askToFinish();
        }
        return true;
    }

    function onPreviousPage() as Boolean {
        if (!_workout.isFinished()) {
            _workout.move(-1);
        }
        WatchUi.requestUpdate();
        return true;
    }

    // Back never leaves a running workout directly, so a stray swipe can't lose it.
    // On the summary it closes the app.
    function onBack() as Boolean {
        if (_workout.isFinished()) {
            return false;
        }
        askToFinish();
        return true;
    }

    private function askToFinish() as Void {
        WatchUi.pushView(new WatchUi.Confirmation("Finish workout?"),
            new FinishDelegate(_workout, _view), WatchUi.SLIDE_UP);
    }
}

class FinishDelegate extends WatchUi.ConfirmationDelegate {
    private var _workout as Workout;
    private var _view as WorkoutView;

    function initialize(workout as Workout, view as WorkoutView) {
        ConfirmationDelegate.initialize();
        _workout = workout;
        _view = view;
    }

    function onResponse(response as WatchUi.Confirm) as Boolean {
        if (response == WatchUi.CONFIRM_YES) {
            _view.stop();
            _workout.finish(System.getTimer());
            // The question closes itself and the workout view below it then shows the summary
        }
        return true;
    }
}
