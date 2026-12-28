import Toybox.Lang;

class Workout {
    public var exercises as Array<Exercise>;
    public var index as Number = 0;
    public var rest as RestTimer = new RestTimer();
    public var heartRate as Number? = null;

    private var _startedAt as Number;
    private var _endedAt as Number? = null;
    private var _restSet as WorkoutSet? = null;
    private var _heartRateSum as Number = 0;
    private var _heartRateCount as Number = 0;

    function initialize(exercises_ as Array<Exercise>, now as Number) {
        exercises = exercises_;
        _startedAt = now;
    }

    function exercise() as Exercise {
        return exercises[index];
    }

    // Moves to another exercise. Returns false at either end of the list.
    function move(step as Number) as Boolean {
        var next = index + step;
        if (next < 0 || next >= exercises.size()) {
            return false;
        }
        index = next;
        return true;
    }

    function tapSet(setIndex as Number, now as Number) as Void {
        var set = exercise().sets[setIndex];
        var wasDone = set.reps != null;
        set.tap();
        if (!wasDone) {
            _restSet = set;
            rest.start(now, exercise().restSeconds);
        } else if (set.reps == null && set == _restSet) {
            // The set that started this rest was cleared
            rest.stop();
        }
    }

    function addHeartRate(value as Number?) as Void {
        heartRate = value;
        if (value != null) {
            _heartRateSum += value;
            _heartRateCount++;
        }
    }

    function finish(now as Number) as Void {
        _endedAt = now;
        rest.stop();
    }

    function isFinished() as Boolean {
        return _endedAt != null;
    }

    function averageHeartRate() as Number? {
        return _heartRateCount == 0 ? null : _heartRateSum / _heartRateCount;
    }

    function durationSeconds(now as Number) as Number {
        var endedAt = _endedAt;
        return ((endedAt == null ? now : endedAt) - _startedAt) / 1000;
    }

    function mainSetsTotal() as Number {
        return countMainSets(false);
    }

    function mainSetsDone() as Number {
        return countMainSets(true);
    }

    function volume() as Float {
        var total = 0.0;
        for (var i = 0; i < exercises.size(); i++) {
            total += exercises[i].volume();
        }
        return total;
    }

    private function countMainSets(onlyDone as Boolean) as Number {
        var count = 0;
        for (var i = 0; i < exercises.size(); i++) {
            var sets = exercises[i].sets;
            for (var j = 0; j < sets.size(); j++) {
                if (!sets[j].isWarmup && (!onlyDone || sets[j].reps != null)) {
                    count++;
                }
            }
        }
        return count;
    }
}
