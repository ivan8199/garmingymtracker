import Toybox.Graphics;
import Toybox.Lang;
import Toybox.Math;

module Draw {
    const MUTED = 0xA9B2BB;
    const DONE = 0x1F7A43;
    const MISSED = 0xFFC629;
    const HEART = 0xFF5A4F;

    const CENTER = Graphics.TEXT_JUSTIFY_CENTER | Graphics.TEXT_JUSTIFY_VCENTER;
    const TEXT_FONTS = [Graphics.FONT_MEDIUM, Graphics.FONT_SMALL, Graphics.FONT_TINY,
        Graphics.FONT_XTINY] as Array<Graphics.FontDefinition>;

    function clear(dc as Graphics.Dc) as Void {
        dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_BLACK);
        dc.clear();
        dc.setAntiAlias(true);
    }

    // Centred text in the largest of TEXT_FONTS, from the given one down, that fits the round screen
    function text(dc as Graphics.Dc, y as Number, value as String, color as Number, largest as Number) as Void {
        var font = TEXT_FONTS[TEXT_FONTS.size() - 1];
        for (var i = largest; i < TEXT_FONTS.size(); i++) {
            var size = dc.getTextDimensions(value, TEXT_FONTS[i]);
            if (size[0] <= widthAt(dc, y, size[1])) {
                font = TEXT_FONTS[i];
                break;
            }
        }
        dc.setColor(color, Graphics.COLOR_TRANSPARENT);
        dc.drawText(dc.getWidth() / 2, y, font, value, CENTER);
    }

    // Usable width of the round screen for a line of this height centred on y
    function widthAt(dc as Graphics.Dc, y as Number, height as Number) as Number {
        var radius = dc.getWidth() / 2;
        // Letters fill about the middle 60% of the font's height
        var offset = (y - radius).abs() + height * 3 / 10;
        if (offset >= radius) {
            return 0;
        }
        return (2 * Math.sqrt(radius * radius - offset * offset)).toNumber() - 16;
    }

    function heart(dc as Graphics.Dc, x as Number, y as Number, r as Number) as Void {
        dc.setColor(HEART, Graphics.COLOR_TRANSPARENT);
        dc.fillCircle(x - r, y, r);
        dc.fillCircle(x + r, y, r);
        dc.fillPolygon([[x - 2 * r + r / 4, y + r / 2], [x + 2 * r - r / 4, y + r / 2], [x, y + 5 * r / 2]]
            as Array<Graphics.Point2D>);
    }
}
