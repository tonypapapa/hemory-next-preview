// Hemory · 首页「今日记忆时长」看板 Flutter 参考实现（支持方案 A 声珠轨 / 方案 B 对称声纹谱）
//
// 对应实验台：docs/design/mobile-app/next/design-system/trace-board-lab.html
// 状态：设计参考代码（本机无 Flutter SDK，尚未在工程内编译验证）。
//
// 核心设计准则：
//   1. 与右上角「正在聆听」胶囊同源的纯圆点粒子语言（粒径 + 明度连续映射分钟数）；
//   2. 零背景点阵纱窗噪声：无记忆过去小时仅在基线留 1 颗极轻微点，未来未到小时更淡；
//   3. 准确 00:00..24:00 时间轴：当前小时列自带底层苔青绿微晕与顶珠慢呼吸（不把 24:00 误标为“现在”）；
//   4. 保留「记忆总时长 (i)」折叠说明与点选任意小时列查看该时段摘要的交互能力。

import 'dart:math' as math;
import 'dart:ui' as ui show Gradient, lerpDouble;

import 'package:flutter/scheduler.dart';
import 'package:flutter/widgets.dart';

enum DailyTraceBoardStyle {
  /// 方案 A（推荐）：24 列整点圆点声珠轨
  beads24,

  /// 方案 B：48 列半小时中轴对称圆点声纹谱
  symmetricWave48,
}

class DailyTraceChart extends StatefulWidget {
  const DailyTraceChart({
    super.key,
    required this.hourlyMinutes,
    required this.currentHour,
    required this.isListening,
    required this.isDarkTheme,
    this.style = DailyTraceBoardStyle.beads24,
    this.selectedHour,
    this.onSelectHour,
  }) : assert(hourlyMinutes.length == 24);

  /// 长度 24，每项为对应整点小时内的有效记忆分钟数（0..60，多设备重叠去重后）。
  final List<double> hourlyMinutes;
  final int currentHour;
  final bool isListening;
  final bool isDarkTheme;
  final DailyTraceBoardStyle style;
  final int? selectedHour;
  final ValueChanged<int?>? onSelectHour;

  @override
  State<DailyTraceChart> createState() => _DailyTraceChartState();
}

class _DailyTraceChartState extends State<DailyTraceChart> with SingleTickerProviderStateMixin {
  late final Ticker _ticker = createTicker(_onTick);
  double _time = 0;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final reduce = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    if (reduce || !widget.isListening) {
      _ticker.stop();
    } else if (!_ticker.isActive) {
      _ticker.start();
    }
  }

  @override
  void didUpdateWidget(covariant DailyTraceChart oldWidget) {
    super.didUpdateWidget(oldWidget);
    final reduce = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    if (reduce || !widget.isListening) {
      _ticker.stop();
    } else if (!_ticker.isActive) {
      _ticker.start();
    }
  }

  void _onTick(Duration elapsed) {
    setState(() => _time = elapsed.inMilliseconds * 0.0018);
  }

  @override
  void dispose() {
    _ticker.dispose();
    super.dispose();
  }

  void _handleTapUp(TapUpDetails details, double width) {
    final cb = widget.onSelectHour;
    if (cb == null) return;
    const padX = 6.0;
    final usable = math.max(1.0, width - padX * 2);
    final hr = (((details.localPosition.dx - padX) / usable) * 23).round().clamp(0, 23);
    if (widget.selectedHour == hr || widget.hourlyMinutes[hr] <= 0) {
      cb(null);
    } else {
      cb(hr);
    }
  }

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(
      builder: (context, constraints) {
        final w = constraints.maxWidth;
        return GestureDetector(
          behavior: HitTestBehavior.opaque,
          onTapUp: (d) => _handleTapUp(d, w),
          child: RepaintBoundary(
            child: SizedBox(
              width: w,
              height: 52,
              child: CustomPaint(
                painter: _DailyTracePainter(
                  bins: widget.hourlyMinutes,
                  currentHour: widget.currentHour,
                  isListening: widget.isListening,
                  isDark: widget.isDarkTheme,
                  style: widget.style,
                  selectedHour: widget.selectedHour,
                  time: _time,
                ),
              ),
            ),
          ),
        );
      },
    );
  }
}

class _DailyTracePainter extends CustomPainter {
  _DailyTracePainter({
    required this.bins,
    required this.currentHour,
    required this.isListening,
    required this.isDark,
    required this.style,
    required this.selectedHour,
    required this.time,
  });

  final List<double> bins;
  final int currentHour;
  final bool isListening, isDark;
  final DailyTraceBoardStyle style;
  final int? selectedHour;
  final double time;

  final Paint _dotPaint = Paint()..isAntiAlias = true;
  final Paint _glowPaint = Paint()..isAntiAlias = true;

  @override
  void paint(Canvas canvas, Size size) {
    final accent = isDark ? const Color(0xFF96CC47) : const Color(0xFF5D8A14);
    final bright = isDark ? const Color(0xFFCEF286) : const Color(0xFF4B7315);
    final under = isDark ? const Color(0xFF7CB634) : const Color(0xFF5D8A14);
    final ink = isDark ? const Color(0xFFE5E8EB) : const Color(0xFF161C1F);

    if (style == DailyTraceBoardStyle.beads24) {
      _paintBeads24(canvas, size, accent, bright, under, ink);
    } else {
      _paintWave48(canvas, size, accent, bright, under, ink);
    }
  }

  void _paintBeads24(Canvas canvas, Size size, Color accent, Color bright, Color under, Color ink) {
    const padX = 6.0, rows = 6, maxR = 2.85;
    final colStep = (size.width - padX * 2) / 23;
    final topY = 7.0, botY = size.height - 7.0;
    final rowStep = (botY - topY) / (rows - 1);
    final pulse = 0.5 + 0.5 * math.sin(time * 1.6);

    if (isListening && currentHour >= 0 && currentHour < 24) {
      final nowX = padX + currentHour * colStep;
      final center = Offset(nowX, botY - 10);
      final glowA = (isDark ? 0.24 : 0.14) * (0.75 + 0.25 * pulse);
      _glowPaint.shader = ui.Gradient.radial(
        center,
        22,
        [under.withValues(alpha: glowA), under.withValues(alpha: 0)],
      );
      canvas.drawRect(Rect.fromLTWH(nowX - 24, 0, 48, size.height), _glowPaint);
    }

    if (selectedHour != null) {
      final sx = padX + selectedHour! * colStep;
      _dotPaint.color = accent.withValues(alpha: isDark ? 0.12 : 0.09);
      canvas.drawRRect(
        RRect.fromRectAndRadius(Rect.fromLTWH(sx - 6.5, 1, 13, size.height - 2), const Radius.circular(6.5)),
        _dotPaint,
      );
    }

    for (var hr = 0; hr < 24; hr++) {
      final cx = padX + hr * colStep;
      final mins = bins[hr];
      final isFuture = hr > currentHour;
      final isNow = hr == currentHour && isListening;
      final isSel = selectedHour == hr;

      if (mins <= 0) {
        _dotPaint.color = ink.withValues(alpha: isFuture ? (isDark ? 0.08 : 0.07) : (isDark ? 0.20 : 0.16));
        canvas.drawCircle(Offset(cx, botY), isFuture ? 1.15 : 1.55, _dotPaint);
        continue;
      }

      final exactBeads = math.max(0.55, (mins / 60.0) * rows);
      final fullCount = exactBeads.ceil();
      for (var b = 0; b < fullCount; b++) {
        final cy = botY - b * rowStep;
        final fillFrac = (exactBeads - b).clamp(0.0, 1.0).toDouble();
        final wave = 0.5 + 0.5 * math.sin(time * (isNow ? 2.1 : 1.1) - b * 0.55 + hr * 0.7);
        final isTop = b == fullCount - 1;

        var rad = maxR * (0.62 + 0.38 * fillFrac) * (isNow && isTop ? (0.94 + 0.16 * pulse) : 1.0);
        if (isSel) rad *= 1.08;

        var alpha = (0.38 + 0.58 * fillFrac) * (0.84 + 0.16 * wave);
        if (isNow && isTop) alpha = math.min(1.0, alpha + 0.18);

        final hot = (isNow && isTop) || isSel ? 0.55 : (b / rows) * 0.35;
        final c = Color.lerp(accent, bright, hot)!;
        _dotPaint.color = c.withValues(alpha: alpha.clamp(0.0, 1.0).toDouble());
        canvas.drawCircle(Offset(cx, cy), rad, _dotPaint);
      }
    }
  }

  void _paintWave48(Canvas canvas, Size size, Color accent, Color bright, Color under, Color ink) {
    const padX = 6.0, cols = 48, gapY = 6.0;
    final colStep = (size.width - padX * 2) / (cols - 1);
    final midY = size.height * 0.5;
    final nowCol = currentHour * 2 + 1;
    final pulse = 0.5 + 0.5 * math.sin(time * 1.8);

    if (isListening) {
      final nowX = padX + nowCol * colStep;
      _glowPaint.shader = ui.Gradient.radial(
        Offset(nowX, midY),
        20,
        [under.withValues(alpha: isDark ? 0.28 : 0.16), under.withValues(alpha: 0)],
      );
      canvas.drawRect(Rect.fromLTWH(nowX - 22, 0, 44, size.height), _glowPaint);
    }

    for (var c = 0; c < cols; c++) {
      final cx = padX + c * colStep;
      final hr = c ~/ 2;
      final nextHr = math.min(23, hr + 1);
      final interp = (c.isEven) ? bins[hr] : (bins[hr] * 0.6 + bins[nextHr] * 0.4);
      final energy = (interp / 56.0).clamp(0.0, 1.0).toDouble();
      final isFuture = c > nowCol;
      final isNow = c == nowCol && isListening;
      final isSel = selectedHour == hr;

      if (isFuture) {
        _dotPaint.color = ink.withValues(alpha: isDark ? 0.08 : 0.07);
        canvas.drawCircle(Offset(cx, midY), 1.0, _dotPaint);
        continue;
      }
      if (energy <= 0.03 && !isNow) {
        _dotPaint.color = ink.withValues(alpha: isDark ? 0.20 : 0.16);
        canvas.drawCircle(Offset(cx, midY), 1.35, _dotPaint);
        continue;
      }

      final pairs = (energy * 3.3).floor();
      final frac = (energy * 3.3) - pairs;
      final breath = 0.88 + 0.12 * math.sin(time * 1.4 + c * 0.45);
      final cRad = (1.7 + 1.15 * math.max(energy, isNow ? 0.65 : 0.0)) * (isNow ? (0.95 + 0.14 * pulse) : 1.0);
      final hot = isNow || isSel ? 0.7 : 0.35 * energy;

      _dotPaint.color = Color.lerp(accent, bright, hot)!.withValues(alpha: (0.65 + 0.35 * energy).clamp(0.0, 1.0));
      canvas.drawCircle(Offset(cx, midY), cRad, _dotPaint);

      for (var p = 1; p <= pairs + 1; p++) {
        final ps = p <= pairs ? 1.0 : frac;
        if (ps <= 0.12) continue;
        final dy = p * gapY;
        final pRad = math.max(0.8, (2.15 - p * 0.28) * (0.55 + 0.45 * ps) * breath);
        final pAlpha = ((0.28 + 0.62 * ps) * (1 - p * 0.14)).clamp(0.0, 1.0).toDouble();
        _dotPaint.color = accent.withValues(alpha: pAlpha);
        canvas.drawCircle(Offset(cx, midY - dy), pRad, _dotPaint);
        canvas.drawCircle(Offset(cx, midY + dy), pRad, _dotPaint);
      }
    }
  }

  @override
  bool shouldRepaint(covariant _DailyTracePainter old) =>
      old.time != time ||
      old.selectedHour != selectedHour ||
      old.isDark != isDark ||
      old.style != style ||
      old.isListening != isListening;
}
