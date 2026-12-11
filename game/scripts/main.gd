extends Control
# Phàm Trần Thăng Tiên v0.2 (Godot 4) — đồng bộ số liệu với docs/GAME_DESIGN.md

const REALMS := [
	{"name": "Phàm Nhân", "need": 20.0, "rate": 1.0, "chance": 100},
	{"name": "Luyện Khí Tầng 1", "need": 80.0, "rate": 2.0, "chance": 100},
	{"name": "Luyện Khí Tầng 2", "need": 260.0, "rate": 4.0, "chance": 100},
	{"name": "Luyện Khí Tầng 3", "need": 750.0, "rate": 8.0, "chance": 95},
	{"name": "Luyện Khí Viên Mãn", "need": 2000.0, "rate": 15.0, "chance": 85},
	{"name": "Trúc Cơ Sơ Kỳ", "need": 5500.0, "rate": 30.0, "chance": 75},
	{"name": "Trúc Cơ Trung Kỳ", "need": 14000.0, "rate": 60.0, "chance": 65},
	{"name": "Kim Đan Sơ Kỳ", "need": -1.0, "rate": 120.0, "chance": 0},
]
const SAVE_PATH := "user://save_v02.cfg"
const OFFLINE_CAP := 8 * 3600.0

var qi := 0.0
var realm := 0
var herbs := 0
var seed_progress := 20.0
var break_bonus := 0

var qi_label: Label
var realm_label: Label
var seed_btn: Button
var pill_btn: Button
var breakthrough_btn: Button
var sprite: TextureRect

func _ready() -> void:
	_build_ui()
	_load()
	_refresh()

func _qi_rate() -> float:
	return float(REALMS[realm]["rate"])

func _build_ui() -> void:
	var bg := ColorRect.new()
	bg.color = Color("fbf3df")
	bg.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(bg)

	var box := VBoxContainer.new()
	box.set_anchors_preset(Control.PRESET_FULL_RECT)
	box.alignment = BoxContainer.ALIGNMENT_CENTER
	box.add_theme_constant_override("separation", 18)
	add_child(box)

	realm_label = Label.new()
	realm_label.add_theme_font_size_override("font_size", 42)
	realm_label.add_theme_color_override("font_color", Color("462d1c"))
	realm_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	box.add_child(realm_label)

	sprite = TextureRect.new()
	sprite.texture = load("res://art/van_sinh_thien.png")
	sprite.custom_minimum_size = Vector2(360, 420)
	sprite.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	sprite.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	box.add_child(sprite)

	qi_label = Label.new()
	qi_label.add_theme_font_size_override("font_size", 30)
	qi_label.add_theme_color_override("font_color", Color("462d1c"))
	qi_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	box.add_child(qi_label)

	var tap := Button.new()
	tap.text = "Thiền định (+Linh khí)"
	tap.custom_minimum_size = Vector2(0, 96)
	tap.pressed.connect(func(): qi += float(1 + realm); _refresh())
	box.add_child(tap)

	seed_btn = Button.new()
	seed_btn.custom_minimum_size = Vector2(0, 88)
	seed_btn.pressed.connect(_harvest_seed)
	box.add_child(seed_btn)

	pill_btn = Button.new()
	pill_btn.custom_minimum_size = Vector2(0, 88)
	pill_btn.pressed.connect(_brew_pill)
	box.add_child(pill_btn)

	breakthrough_btn = Button.new()
	breakthrough_btn.custom_minimum_size = Vector2(0, 96)
	breakthrough_btn.pressed.connect(_breakthrough)
	box.add_child(breakthrough_btn)

	var t := Timer.new()
	t.wait_time = 1.0
	t.autostart = true
	t.timeout.connect(_on_tick)
	add_child(t)

func _on_tick() -> void:
	qi += _qi_rate()
	if seed_progress < 100.0:
		seed_progress = minf(100.0, seed_progress + 2.0)
	_refresh()
	_save()

func _harvest_seed() -> void:
	if seed_progress >= 100.0:
		seed_progress = 0.0
		herbs += 1
		qi += _qi_rate() * 15.0
		_flash_sprite("res://art/van_sinh_cuoi_nhe.png")
		_refresh()

func _brew_pill() -> void:
	if herbs >= 3:
		herbs -= 3
		qi += maxf(40.0, _qi_rate() * 120.0)
		_flash_sprite("res://art/van_sinh_cuoi_to.png")
		_refresh()

func _breakthrough() -> void:
	var need: float = REALMS[realm]["need"]
	if need < 0.0 or qi < need:
		return
	qi -= need
	var chance: int = mini(100, int(REALMS[realm]["chance"]) + break_bonus)
	break_bonus = 0
	if randi_range(1, 100) <= chance:
		realm += 1
		_flash_sprite("res://art/van_sinh_cuoi_to.png")
	else:
		qi += floor(need * 0.35)
		_flash_sprite("res://art/van_sinh_ngac_nhien.png")
	_refresh()
	_save()

func _flash_sprite(path: String) -> void:
	sprite.texture = load(path)
	await get_tree().create_timer(1.2).timeout
	sprite.texture = load("res://art/van_sinh_thien.png")

func _refresh() -> void:
	realm_label.text = REALMS[realm]["name"]
	qi_label.text = "Linh khí: %d (+%.0f/s) · Linh Thảo: %d" % [int(qi), _qi_rate(), herbs]
	seed_btn.text = "Thu hoạch Hạt Giống Kỳ Lạ!" if seed_progress >= 100.0 else "Hạt Giống Kỳ Lạ: %d%%" % int(seed_progress)
	seed_btn.disabled = seed_progress < 100.0
	pill_btn.text = "Luyện Ngưng Khí Đan (cần 3 Linh Thảo)"
	pill_btn.disabled = herbs < 3
	var need: float = REALMS[realm]["need"]
	if need < 0.0:
		breakthrough_btn.text = "Đã đạt Kim Đan Sơ Kỳ (Đỉnh v0.2)"
		breakthrough_btn.disabled = true
	else:
		var chance: int = mini(100, int(REALMS[realm]["chance"]) + break_bonus)
		breakthrough_btn.text = "Đột phá (cần %d · %d%%)" % [int(need), chance]
		breakthrough_btn.disabled = qi < need

func _save() -> void:
	var c := ConfigFile.new()
	c.set_value("s", "qi", qi)
	c.set_value("s", "realm", realm)
	c.set_value("s", "herbs", herbs)
	c.set_value("s", "seed", seed_progress)
	c.set_value("s", "bonus", break_bonus)
	c.set_value("s", "time", Time.get_unix_time_from_system())
	c.save(SAVE_PATH)

func _load() -> void:
	var c := ConfigFile.new()
	if c.load(SAVE_PATH) != OK:
		return
	qi = c.get_value("s", "qi", 0.0)
	realm = clampi(int(c.get_value("s", "realm", 0)), 0, REALMS.size() - 1)
	herbs = int(c.get_value("s", "herbs", 0))
	seed_progress = float(c.get_value("s", "seed", 20.0))
	break_bonus = int(c.get_value("s", "bonus", 0))
	var away: float = Time.get_unix_time_from_system() - float(c.get_value("s", "time", Time.get_unix_time_from_system()))
	qi += _qi_rate() * clampf(away, 0.0, OFFLINE_CAP)
