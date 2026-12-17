// Hemory · 聆听胶囊「圆点光源 + 动态长拖尾」Flutter 参考实现（V3-A / V3-B / V3-C）
//
// 对应原型：docs/design/mobile-app/next/design-system/listen-lab.html
// 状态：设计参考代码（本机无 Flutter SDK，尚未在工程内编译验证；算法与实验台 1:1 对齐）。
//
// 核心升级点：
//   1. 纯正圆点（canvas.drawCircle）+ 粒径随能量呼吸（0.64× 微尘尾 → 1.08× 饱满亮珠）；
//   2. 右缘发光声源（RadialGradient 半圆边缘柔辉光 + 右侧 1~4 列注入增益 + 高能白绿高光核）；
//   3. 满幅胶囊长拖尾（154×52 全胶囊 34 列 × 11 行，说话时 tailPow 自动拉平向左侧深处延伸，
//      停顿时从容收拢回右端，且每排延伸极限参差错落，无死板截断墙）；
//   4. 左侧文字护字遮罩（smoothstep 58..96px 柔和限幅，粒子流进文字底层但绝不糊字）；
//   5. 可选声波微漂移（ListeningDitherPreset.freeDrift：二阶阻尼湍流 + 重音推力，突破死网格）。

import 'dart:math' as math;
import 'dart:typed_data';
import 'dart:ui' as ui show Gradient, lerpDouble;

import 'package:flutter/scheduler.dart';
import 'package:flutter/widgets.dart';

// ───────────────────────────── 预设档位（底层无黑边腔体底光） ─────────────────────────────
//
// 关键工程约束（防 1px 黑边铁律）：
//   外层胶囊容器绝不可包 `Border.all` 或独立黑底 `BoxDecoration`，否则会在 `ClipRRect` 外圈套出一道 1px 黑环！
//   必须由本 `ListeningDither` 内部的 `ClipRRect` 统一绘制：① 胶囊底材色 → ② 低明度苔青绿底层漫射光（无表层亮线，
//   直达第 0 像素边缘）→ ③ 高明度前景圆点粒子（#CFF389 → #F6FFE2），从而保证 0.0px 黑边且圆点清晰悬浮于底光之上。

class CapsuleUnderGlow {
  const CapsuleUnderGlow({
    required this.depth,
    required this.reach,
    required this.strength,
    required this.cavity,
  });

  final double depth;    // 从胶囊第 0 像素外沿向内漫射深度（逻辑 px）
  final double reach;    // 从右向左延伸占胶囊宽度比例（0..1）
  final double strength; // 底层苔青绿混入胶囊黑底的峰值比例（刻意低于圆点明度，确保沉在底层）
  final double cavity;   // 右端半圆腔体柔和托底权重

  static const soft = CapsuleUnderGlow(depth: 14, reach: 0.66, strength: 0.36, cavity: 0.28);
  static const standard = CapsuleUnderGlow(depth: 19, reach: 0.78, strength: 0.50, cavity: 0.34);
  static const deep = CapsuleUnderGlow(depth: 25, reach: 0.86, strength: 0.64, cavity: 0.40);
}

class ListeningDitherConfig {
  const ListeningDitherConfig({
    required this.maxCols,
    required this.idleTailPow,
    required this.talkTailPow,
    required this.sourceBoost,
    required this.underTextCap,
    required this.drift,
    this.underGlow = CapsuleUnderGlow.deep,
  });

  final int maxCols;
  final double idleTailPow;
  final double talkTailPow;
  final double sourceBoost;
  final double underTextCap;
  final bool drift;
  final CapsuleUnderGlow? underGlow;

  /// V3-A 深润档（主厨已定稿默认）：78% 圆点长尾 + 零黑边深润底层苔青绿从右向左漫射底光
  static const balanced = ListeningDitherConfig(
    maxCols: 26,
    idleTailPow: 1.85,
    talkTailPow: 0.95,
    sourceBoost: 0.54,
    underTextCap: 0.22,
    drift: false,
    underGlow: CapsuleUnderGlow.deep,
  );

  /// V3-A 轻柔底层档
  static const softUnderGlow = ListeningDitherConfig(
    maxCols: 26,
    idleTailPow: 1.85,
    talkTailPow: 0.95,
    sourceBoost: 0.54,
    underTextCap: 0.22,
    drift: false,
    underGlow: CapsuleUnderGlow.soft,
  );

  /// V3-A 深润底层档
  static const deepUnderGlow = ListeningDitherConfig(
    maxCols: 26,
    idleTailPow: 1.85,
    talkTailPow: 0.95,
    sourceBoost: 0.54,
    underTextCap: 0.22,
    drift: false,
    underGlow: CapsuleUnderGlow.deep,
  );
}

// ───────────────────────────── 音频输入层 ─────────────────────────────

class ListenAudioFrame {
  ListenAudioFrame(int rows) : bands = Float32List(rows)..fillRange(0, rows, 0.3);

  double level = 0; // 0..1（起 26ms / 落 170ms）
  final Float32List bands; // 0 = 顶行高频，rows-1 = 底行低频
  bool onset = false;
}

abstract class ListenAudioSource {
  void tick(double dt, ListenAudioFrame out);
}

/// 真实录音电平 + 可选频段接入
class MeteredAudioSource implements ListenAudioSource {
  double _target = 0, _slow = 0, _cool = 0;
  Float32List? _bands;

  void pushDbfs(double dbfs) => _target = ((dbfs + 58) / 45).clamp(0.0, 1.0).toDouble();
  void pushBands(Float32List normalized) => _bands = normalized;

  @override
  void tick(double dt, ListenAudioFrame out) {
    final k = 1 - math.exp(-dt / (_target > out.level ? 0.026 : 0.17));
    out.level += (_target - out.level) * k;
    _slow += (out.level - _slow) * (1 - math.exp(-dt / 0.25));
    _cool -= dt;
    out.onset = out.level - _slow > 0.09 && _cool <= 0;
    if (out.onset) _cool = 0.09;
    final b = _bands;
    if (b != null && b.length == out.bands.length) out.bands.setAll(0, b);
  }
}

/// 无实时音频时的程序化人声兜底（音节→词→句→停顿）
class SpeechSim implements ListenAudioSource {
  SpeechSim({int seed = 20261211, this.quiet = false}) : _rnd = math.Random(seed) {
    _enterPause(first: true);
  }

  final math.Random _rnd;
  final bool quiet;
  bool _inSyl = false, _fric = false;
  double _t = 0, _dur = 0, _peak = 0, _wordGain = 1, _f1 = 0.3, _f2 = 0.6;
  int _sylLeft = 0, _wordsLeft = 0;

  double _r(double a, double b) => a + (b - a) * _rnd.nextDouble();

  void _enterPause({bool first = false}) {
    _inSyl = false;
    _t = 0;
    _dur = quiet
        ? _r(1.8, 5.0)
        : first
            ? _r(0.04, 0.35)
            : (_rnd.nextDouble() < 0.16 ? _r(1.2, 2.5) : _r(0.28, 1.05));
    _wordsLeft = _r(3, 9).round();
    _newWord();
  }

  void _newWord() {
    _sylLeft = _r(1, 4).round();
    _wordGain = _r(0.55, 1.0);
  }

  void _newSyl() {
    _inSyl = true;
    _t = 0;
    _fric = _rnd.nextDouble() < 0.18;
    _dur = _fric ? _r(0.06, 0.14) : _r(0.08, 0.23);
    _peak = _wordGain * _r(0.65, 1.0) * (_fric ? 0.58 : 1) * (quiet ? 0.40 : 1);
    _f1 = _fric ? _r(0.75, 0.94) : _r(0.15, 0.42);
    _f2 = _fric ? _f1 : _r(0.46, 0.72);
  }

  @override
  void tick(double dt, ListenAudioFrame out) {
    out.onset = false;
    _t += dt;
    double amp = 0;
    if (!_inSyl) {
      if (_t >= _dur) {
        _newSyl();
        out.onset = true;
      }
    } else {
      final p = _t / _dur;
      final env = p < 0.15
          ? p / 0.15
          : p < 0.6
              ? 1 - 0.12 * (p - 0.15) / 0.45
              : 0.88 * math.pow(1 - (p - 0.6) / 0.4, 1.6).toDouble();
      amp = _peak * math.max(0.0, env) * (0.92 + 0.16 * _rnd.nextDouble());
      if (_t >= _dur) {
        _sylLeft--;
        _inSyl = false;
        _t = 0;
        if (_sylLeft > 0) {
          _dur = _r(0.025, 0.065);
        } else if (--_wordsLeft > 0) {
          _newWord();
          _dur = _r(0.08, 0.20);
        } else {
          _enterPause();
        }
      }
    }
    final noise = (quiet ? 0.035 : 0.055) * (0.55 + 0.9 * _rnd.nextDouble());
    final raw = 1 - math.exp(-1.75 * (amp + noise));
    out.level += (raw - out.level) * (1 - math.exp(-dt / (raw > out.level ? 0.026 : 0.17)));

    final rows = out.bands.length;
    double mx = 0;
    for (var r = 0; r < rows; r++) {
      final y = 1 - r / (rows - 1);
      double g = math.exp(-math.pow(y - _f1, 2) / (2 * (_fric ? 0.0121 : 0.0324)));
      if (!_fric) g += 0.62 * math.exp(-math.pow(y - _f2, 2) / (2 * 0.0196));
      out.bands[r] = amp * g;
      mx = math.max(mx, out.bands[r]);
    }
    for (var r = 0; r < rows; r++) {
      out.bands[r] = mx > 0 ? 0.25 + 0.75 * out.bands[r] / mx : 0.28 + 0.14 * _rnd.nextDouble();
    }
  }
}

// ───────────────────────────── 满幅胶囊点阵场 ─────────────────────────────

class ListenDitherGeometry {
  ListenDitherGeometry({this.width = 154, this.height = 52, this.rows = 11, this.gap = 1.45})
      : padY = 2.2,
        padRight = 2.2,
        cell = 0,
        pitch = 0,
        cols = 0 {
    final innerH = height - padY * 2;
    cell = (innerH - gap * (rows - 1)) / rows;
    pitch = cell + gap;
    cols = ((width - padRight * 2 + gap) / pitch).floor();
  }

  final double width, height, gap, padY, padRight;
  final int rows;
  late final double cell, pitch;
  late final int cols;

  int get count => rows * cols;
  int index(int c, int r) => r * cols + c; // c=0 最右列（紧贴右侧光源入口）
}

double _hash(int c, int r) {
  final s = math.sin(c * 12.9898 + r * 78.233) * 43758.5453;
  return s - s.floorToDouble();
}

double _smoothstep(double e0, double e1, double x) {
  final t = ((x - e0) / (e1 - e0)).clamp(0.0, 1.0).toDouble();
  return t * t * (3 - 2 * t);
}

class ListenDitherField extends ChangeNotifier {
  ListenDitherField(this.geo, {this.config = ListeningDitherConfig.balanced})
      : alpha = Float32List(geo.count),
        dx = Float32List(geo.count),
        dy = Float32List(geo.count),
        _vel = Float32List(geo.count),
        _vx = Float32List(geo.count),
        _vy = Float32List(geo.count),
        _spark = Float32List(geo.count),
        _target = Float32List(geo.count),
        _stiff = Float32List(geo.count),
        _histLevel = Float32List(geo.cols + 3),
        _histBands = List.generate(geo.cols + 3, (_) => Float32List(geo.rows)..fillRange(0, geo.rows, 0.3)),
        _curBands = Float32List(geo.rows)..fillRange(0, geo.rows, 0.3) {
    for (var c = 0; c < geo.cols; c++) {
      for (var r = 0; r < geo.rows; r++) {
        _stiff[geo.index(c, r)] = 140 + 175 * _hash(c + 7, r + 3);
      }
    }
  }

  static const double colDt = 0.046; // 34 列容纳约 1.5s 向左声波尾迹

  final ListenDitherGeometry geo;
  ListeningDitherConfig config;

  final Float32List alpha, dx, dy;
  final Float32List _vel, _vx, _vy, _spark, _target, _stiff, _histLevel, _curBands;
  final List<Float32List> _histBands;
  final math.Random _rnd = math.Random(101);

  double _acc = 0, _curMax = 0, _frac = 0, _flow = 0, _time = 0;
  double gate = 1, mix = 0, energyHold = 0, currentLevel = 0;

  double _colLevel(int c) => ui.lerpDouble(_histLevel[c], c == 0 ? _curMax : _histLevel[c - 1], _frac)!;
  double _colBand(int c, int r) => ui.lerpDouble(_histBands[c][r], c == 0 ? _curBands[r] : _histBands[c - 1][r], _frac)!;

  void update(double dt, ListenAudioFrame input, {required bool listening}) {
    final g = geo;
    final cfg = config;
    _time += dt;
    currentLevel = input.level;

    final gT = listening ? 1.0 : 0.0;
    gate += (gT - gate) * (1 - math.exp(-dt / 0.35));
    mix += ((1 - gT) - mix) * (1 - math.exp(-dt / 0.5));

    final lvNow = input.level * gate;
    final hk = 1 - math.exp(-dt / (lvNow > energyHold ? 0.08 : 0.65));
    energyHold += (lvNow - energyHold) * hk;

    // 1. 声音历史向左推进
    _curMax = math.max(_curMax, input.level);
    for (var r = 0; r < g.rows; r++) {
      _curBands[r] += (input.bands[r] - _curBands[r]) * 0.32;
    }
    _acc += dt;
    while (_acc >= colDt) {
      _acc -= colDt;
      for (var i = _histLevel.length - 1; i > 0; i--) {
        _histLevel[i] = _histLevel[i - 1];
        _histBands[i].setAll(0, _histBands[i - 1]);
      }
      _histLevel[0] = _curMax;
      _histBands[0].setAll(0, _curBands);
      _curMax = input.level;
    }
    _frac = _acc / colDt;

    // 2. 流速与重音闪烁
    _flow += dt * ui.lerpDouble(1.0 + 5.8 * lvNow, 0.72, mix)!;
    final sd = math.exp(-dt / 0.11);
    for (var i = 0; i < _spark.length; i++) {
      _spark[i] *= sd;
    }
    if (input.onset && lvNow > 0.36 && gate > 0.5) {
      final n = 2 + (_rnd.nextDouble() * 3 + lvNow * 3).round();
      for (var k = 0; k < n; k++) {
        final col = (math.pow(_rnd.nextDouble(), 1.6) * 7).floor().clamp(0, g.cols - 1);
        final row = _pickRow(input.bands);
        final id = g.index(col, row);
        _spark[id] = 1;
        if (cfg.drift) {
          _vx[id] -= (6 + _rnd.nextDouble() * 9) * lvNow;
          _vy[id] += (_rnd.nextDouble() - 0.5) * 8 * lvNow;
        }
      }
    }

    // 3. 动态长拖尾 + 右缘声源核 + 文字保护遮罩
    final dynPow = ui.lerpDouble(cfg.idleTailPow, cfg.talkTailPow, (energyHold * 1.25).clamp(0.0, 1.0))!;
    for (var r = 0; r < g.rows; r++) {
      final rowSpeed = 0.42 + 0.78 * _hash(r + 5, 3);
      final rowPhase = _hash(r, 11) * 6.2832;
      final rowReach = cfg.maxCols * (0.80 + 0.20 * _hash(r + 3, 19));

      for (var c = 0; c < g.cols; c++) {
        final id = g.index(c, r);
        if (c >= rowReach) {
          _target[id] = 0;
          continue;
        }
        final h1 = _hash(c, r), h2 = _hash(c + 31, r + 17);
        final normX = 1 - c / rowReach;
        final tail = math.pow(math.max(0.0, normX), dynPow).toDouble();

        final w1 = math.sin(c * 0.48 - _flow * rowSpeed + rowPhase + h2 * 2.4);
        final w2 = math.sin(c * 1.18 - _flow * rowSpeed * 0.45 + rowPhase * 1.7);
        final wave = math.max(0.0, 0.6 * w1 + 0.4 * w2);

        final lv = _colLevel(c) * gate, pf = _colBand(c, r);
        final srcEdge = cfg.sourceBoost * math.exp(-c / 2.6) * (0.42 + 0.82 * lvNow) * (0.55 + 0.45 * pf);
        final listenT = 0.14 + wave * (0.16 + 1.02 * lv * (0.45 + 0.55 * pf)) + 0.58 * lv * pf * (0.7 + 0.3 * h1);
        final idleT = 0.34 + 0.20 * wave;

        final cellX = g.width - g.padRight - c * g.pitch - g.cell * 0.5;
        final textShield = ui.lerpDouble(cfg.underTextCap, 1.0, _smoothstep(58, 96, cellX))!;

        _target[id] = (tail * ui.lerpDouble(listenT, idleT, mix)! * (0.78 + 0.44 * h1) +
                srcEdge * (1 - mix) +
                _spark[id] * 0.9 * math.pow(normX, 0.45)) *
            textShield;

        if (cfg.drift) {
          final turbX = math.sin(_time * 2.3 + r * 1.1 + c * 0.5) * 1.45 * (0.2 + 0.8 * lv);
          final turbY = math.cos(_time * 1.9 + c * 0.7 + r * 0.9) * 1.35 * (0.2 + 0.8 * lv);
          _vx[id] += (42 * (turbX - dx[id]) - 9.5 * _vx[id]) * dt;
          _vy[id] += (42 * (turbY - dy[id]) - 9.5 * _vy[id]) * dt;
          dx[id] += _vx[id] * dt;
          dy[id] += _vy[id] * dt;
        }
      }
    }

    // 4. 欠阻尼弹簧积分
    final sub = math.max(1, (dt * 120).ceil());
    final h = dt / sub;
    for (var s = 0; s < sub; s++) {
      for (var i = 0; i < alpha.length; i++) {
        final k = _stiff[i];
        final cd = 2 * 0.62 * math.sqrt(k);
        _vel[i] += (k * (_target[i] - alpha[i]) - cd * _vel[i]) * h;
        alpha[i] += _vel[i] * h;
      }
    }
    notifyListeners();
  }

  int _pickRow(Float32List bands) {
    double sum = 0;
    for (final b in bands) {
      sum += b;
    }
    var pick = _rnd.nextDouble() * sum;
    for (var r = 0; r < bands.length - 1; r++) {
      pick -= bands[r];
      if (pick <= 0) return r;
    }
    return bands.length - 1;
  }
}

// ───────────────────────────── 绘制（圆点 + 右缘辉光 + 高光核） ─────────────────────────────

class ListenDitherPainter extends CustomPainter {
  ListenDitherPainter(
    this.field, {
    required this.pillBgColor,
    required this.underlayGlowColor,
    required this.listenColor,
    required this.coreHighlightColor,
    required this.muteColor,
    required this.isDarkTheme,
  }) : super(repaint: field);

  final ListenDitherField field;
  final Color pillBgColor, underlayGlowColor, listenColor, coreHighlightColor, muteColor;
  final bool isDarkTheme;

  final Paint _bgPaint = Paint()..isAntiAlias = true;
  final Paint _paint = Paint()..isAntiAlias = true;
  final Paint _cavityPaint = Paint()..isAntiAlias = true;
  final Paint _wallPaint = Paint()
    ..isAntiAlias = true
    ..style = PaintingStyle.stroke;
  final Paint _leftRimPaint = Paint()
    ..isAntiAlias = true
    ..style = PaintingStyle.stroke;

  @override
  void paint(Canvas canvas, Size size) {
    final g = field.geo;
    final cfg = field.config;
    final sx = size.width / g.width, sy = size.height / g.height;
    final base = Color.lerp(listenColor, muteColor, field.mix)!;
    final lvBoost = (field.currentLevel * 1.15).clamp(0.0, 1.0).toDouble();
    final holdBoost = (field.energyHold * 1.25).clamp(0.0, 1.0).toDouble();

    // 0. 胶囊底材色直接铺满整个被 ClipRRect 裁切的画布（彻底杜绝父容器分离抗锯齿造成的 1px 黑边）
    _bgPaint.color = pillBgColor;
    canvas.drawRect(Offset.zero & size, _bgPaint);

    // 1. 最底层：零黑边从右向左贴壁漫射底光（无表层 1px 亮线，采用低明度苔青绿，稳稳垫在圆点下方）
    //    （注：若工程启用 Impeller FragmentShader，可直接用 4 行 Stadium SDF `inward = max(0, R - length(p - vec2(clamp(p.x, R, W-R), R)))` 替换此段）
    final ug = cfg.underGlow;
    if (ug != null && field.mix < 0.98) {
      final live = (1 - field.mix) * (0.56 + 0.44 * lvBoost);
      final reach = (ug.reach + 0.08 * holdBoost).clamp(0.0, 1.0).toDouble();
      final leftFadeX = size.width * (1 - reach);
      final rightX = size.width;

      // 1A. 向外大幅外扩描边 + 高斯柔化：保证在 ClipRRect 边界第 0 像素处处于满峰值，0.0px 黑边，且向内无锐线漫射
      final sigma = ug.depth * 0.42 * sx;
      final outset = ug.depth * 0.75;
      final peakA = (ug.strength * live).clamp(0.0, 1.0).toDouble();
      _wallPaint
        ..strokeWidth = (ug.depth * 0.85 + outset * 2) * sx
        ..maskFilter = MaskFilter.blur(BlurStyle.normal, sigma)
        ..shader = ui.Gradient.linear(
          Offset(rightX, 0),
          Offset(leftFadeX, 0),
          [
            underlayGlowColor.withValues(alpha: peakA),
            underlayGlowColor.withValues(alpha: (peakA * 0.72).clamp(0.0, 1.0).toDouble()),
            underlayGlowColor.withValues(alpha: (peakA * 0.26).clamp(0.0, 1.0).toDouble()),
            underlayGlowColor.withValues(alpha: 0),
          ],
          const [0.0, 0.22, 0.58, 1.0],
        );
      final wallRect = Rect.fromLTWH(
        -outset * sx,
        -outset * sy,
        size.width + outset * 2 * sx,
        size.height + outset * 2 * sy,
      );
      canvas.drawRRect(
        RRect.fromRectAndRadius(wallRect, Radius.circular((g.height * 0.5 + outset) * sy)),
        _wallPaint,
      );

      // 1B. 右端半圆腔体柔和托底
      final capA = (ug.strength * ug.cavity * live).clamp(0.0, 1.0).toDouble();
      final center = Offset((g.width - g.height * 0.28) * sx, (g.height * 0.5) * sy);
      final radius = (g.height * 0.75) * sx;
      _cavityPaint.shader = ui.Gradient.radial(
        center,
        radius,
        [
          underlayGlowColor.withValues(alpha: capA),
          underlayGlowColor.withValues(alpha: (capA * 0.45).clamp(0.0, 1.0).toDouble()),
          underlayGlowColor.withValues(alpha: 0),
        ],
        const [0.0, 0.45, 1.0],
      );
      canvas.drawRect(Offset.zero & size, _cavityPaint);
    }

    // 深色主题下仅在左侧暗区（或未聆听态）保留极淡轮廓，右侧发光边缘保持 0 遮挡
    if (isDarkTheme) {
      final idleA = ui.lerpDouble(0.11, 0.14, field.mix)!;
      final rightA = ui.lerpDouble(0.0, 0.14, field.mix)!;
      _leftRimPaint
        ..strokeWidth = 1.0 * sx
        ..shader = ui.Gradient.linear(
          Offset.zero,
          Offset(size.width, 0),
          [
            const Color(0xFFE5E8EB).withValues(alpha: idleA),
            const Color(0xFFE5E8EB).withValues(alpha: idleA * 0.5),
            const Color(0xFFE5E8EB).withValues(alpha: rightA),
            const Color(0xFFE5E8EB).withValues(alpha: rightA),
          ],
          const [0.0, 0.38, 0.65, 1.0],
        );
      canvas.drawRRect(
        RRect.fromRectAndRadius(
          Rect.fromLTWH(0.5 * sx, 0.5 * sy, size.width - sx, size.height - sy),
          Radius.circular((g.height * 0.5 - 0.5) * sy),
        ),
        _leftRimPaint,
      );
    }

    // 2. 纯圆点粒子（随亮度呼吸粒径 + 高能高光白绿核 + 右半圆弧边界自然内缩）
    final halfY = g.height * 0.5;
    final capR = halfY - 1.2;
    final rightCenterX = g.width - halfY;

    for (var r = 0; r < g.rows; r++) {
      for (var c = 0; c < g.cols; c++) {
        final id = g.index(c, r);
        final rawA = field.alpha[id];
        if (rawA <= 0.016) continue;
        final a = rawA.clamp(0.0, 1.0).toDouble();

        final cx = g.width - g.padRight - c * g.pitch - g.cell * 0.5 + (cfg.drift ? field.dx[id] : 0);
        final cy = g.padY + r * g.pitch + g.cell * 0.5 + (cfg.drift ? field.dy[id] : 0);

        if (cx > rightCenterX) {
          final dxCap = cx - rightCenterX, dyCap = cy - halfY;
          if (math.sqrt(dxCap * dxCap + dyCap * dyCap) + g.cell * 0.38 > capR) continue;
        }

        final hot = _smoothstep(0.68, 1.18, rawA) * (1 - field.mix) * 0.58;
        final dotColor = Color.lerp(base, coreHighlightColor, hot)!;
        _paint.color = dotColor.withValues(alpha: a);

        final breathScale = 0.64 + 0.44 * a;
        final radius = (g.cell * 0.5 * breathScale) * sx;
        canvas.drawCircle(Offset(cx * sx, cy * sy), radius, _paint);
      }
    }
  }

  @override
  bool shouldRepaint(covariant ListenDitherPainter old) =>
      old.pillBgColor != pillBgColor ||
      old.underlayGlowColor != underlayGlowColor ||
      old.listenColor != listenColor ||
      old.coreHighlightColor != coreHighlightColor ||
      old.muteColor != muteColor ||
      old.isDarkTheme != isDarkTheme ||
      old.field != field;
}

// ───────────────────────────── Widget ─────────────────────────────

class ListeningDither extends StatefulWidget {
  const ListeningDither({
    super.key,
    required this.listening,
    this.config = ListeningDitherConfig.balanced,
    this.source,
    this.isDarkTheme = false,
    this.pillBgColor,
    this.underlayGlowColor = const Color(0xFF7AB234),  // 低明度苔青绿底层漫射光（沉在圆点下方）
    this.listenColor = const Color(0xFFCFF389),        // 前景圆点嫩绿
    this.coreHighlightColor = const Color(0xFFF6FFE2), // 前景圆点高能浅白绿核
    this.muteColor = const Color(0xFF7C848E),
  });

  /// 解决「深色背景显灰 vs 浅色背景过深」的双主题光学解耦色值：
  /// - 浅色画布 (#F2F3F5) 用温润柔炭 `0xFF1C2023`（避免纯黑过重刺眼）；
  /// - 深色画布 (#121416) 反向压沉至黑曜石内凹声腔 `0xFF0B0D0F`（彻底去灰、绿光更通透，左端由渐隐微光定位轮廓）；
  /// - 备选：深色浮卡沉炭 `0xFF16191B`（配外层暗投影）或单材质 87% 烟熏半透 `0xDE0B0E10`。
  static const Color defaultLightPillBg = Color(0xFF1C2023);
  static const Color defaultDarkPillBg = Color(0xFF0B0D0F);

  final bool listening;
  final ListeningDitherConfig config;
  final ListenAudioSource? source;
  final bool isDarkTheme;

  /// 不传则按 [isDarkTheme] 自动取 [defaultDarkPillBg] / [defaultLightPillBg]。
  final Color? pillBgColor;
  final Color underlayGlowColor, listenColor, coreHighlightColor, muteColor;

  @override
  State<ListeningDither> createState() => _ListeningDitherState();
}

class _ListeningDitherState extends State<ListeningDither> with SingleTickerProviderStateMixin {
  final ListenDitherGeometry _geo = ListenDitherGeometry();
  late final ListenDitherField _field = ListenDitherField(_geo, config: widget.config);
  late final ListenAudioFrame _frame = ListenAudioFrame(_geo.rows);
  late final ListenAudioSource _fallback = SpeechSim();
  late final Ticker _ticker = createTicker(_onTick);
  Duration _last = Duration.zero;

  ListenAudioSource get _source => widget.source ?? _fallback;

  @override
  void didUpdateWidget(covariant ListeningDither oldWidget) {
    super.didUpdateWidget(oldWidget);
    _field.config = widget.config;
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final reduce = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    if (reduce) {
      _ticker.stop();
      _source.tick(1 / 60, _frame);
      _field.update(1 / 60, _frame, listening: widget.listening);
    } else if (!_ticker.isActive) {
      _last = Duration.zero;
      _ticker.start();
    }
  }

  void _onTick(Duration elapsed) {
    final dt = _last == Duration.zero ? 1 / 60 : ((elapsed - _last).inMicroseconds / 1e6).clamp(0.0, 0.05).toDouble();
    _last = elapsed;
    _source.tick(dt, _frame);
    _field.update(dt, _frame, listening: widget.listening);
  }

  @override
  void dispose() {
    _ticker.dispose();
    _field.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return RepaintBoundary(
      child: ClipRRect(
        borderRadius: BorderRadius.circular(999),
        child: SizedBox(
          width: _geo.width,
          height: _geo.height,
          child: CustomPaint(
            painter: ListenDitherPainter(
              _field,
              pillBgColor: widget.pillBgColor ??
                  (widget.isDarkTheme ? ListeningDither.defaultDarkPillBg : ListeningDither.defaultLightPillBg),
              underlayGlowColor: widget.underlayGlowColor,
              listenColor: widget.listenColor,
              coreHighlightColor: widget.coreHighlightColor,
              muteColor: widget.muteColor,
              isDarkTheme: widget.isDarkTheme,
            ),
          ),
        ),
      ),
    );
  }
}
