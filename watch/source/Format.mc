import Toybox.Lang;

module Format {
    const BAR_WEIGHT = 20.0;
    const PLATES = [25.0, 20.0, 15.0, 10.0, 5.0, 2.5, 1.25] as Array<Float>;

    // 42.5 -> "42.5", 30.0 -> "30", 1.25 -> "1.25"
    function number(value as Float) as String {
        if (value == value.toNumber()) {
            return value.toNumber().toString();
        }
        if (value * 10 == (value * 10).toNumber()) {
            return value.format("%.1f");
        }
        return value.format("%.2f");
    }

    function clock(seconds as Number) as String {
        return (seconds / 60) + ":" + (seconds % 60).format("%02d");
    }

    function weight(equipment as Equipment, value as Float) as String {
        return (equipment == EQUIPMENT_DUMBBELL ? "2 x " : "") + number(value) + " kg";
    }

    // Plates for one side of the bar, largest first
    function platesPerSide(total as Float) as String {
        var left = (total - BAR_WEIGHT) / 2;
        var text = "";
        for (var i = 0; i < PLATES.size(); i++) {
            while (left >= PLATES[i]) {
                text += (text.length() == 0 ? "" : " + ") + number(PLATES[i]);
                left -= PLATES[i];
            }
        }
        return text.length() == 0 ? "Empty bar" : text + " per side";
    }
}
