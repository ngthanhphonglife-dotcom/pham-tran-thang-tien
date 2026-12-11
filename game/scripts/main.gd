extends Control
# Prototype idle: thiền định tích linh khí, đột phá cảnh giới.

const REALMS := [
	{"name": "Phàm Nhân", "need": 10.0},
	{"name": "Luyện Khí Tầng 1", "need": 50.0},
	{"name": "Luyện Khí Tầng 2", "need": 200.0},
	{"name": "Luyện Khí Tầng 3", "need": 800.0},
	{"name": "Trúc Cơ", "need": 3000.0},
]
const SAVE_PATH := "user://save.cfg"
const OFFLINE_CAP := 8 * 3600.0

var qi := 0.0
var realm := 0
var rate := 1.0
var qi_label: Label
var realm_label: Label
var breakthrough_btn: Button
var sprite: TextureRect

func _ready() -> void:
	_build_ui()
	_load()
	_refresh()

func _build_ui() -> void:
	var bg := ColorRect.new()
	bg.color = Color("f6e9c9")
	bg.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(bg)
	var box := VBoxContainer.new()
	box.set_anchors_preset(Control.PRESET_FULL_RECT)
	box.alignment = BoxContainer.ALIGNMENT_CENTER
	box.add_theme_constant_override("separation", 24)
	add_child(box)
	realm_label = Label.new()
	realm_label.add_theme_font_size_override("font_size", 44)
	realm_label.add_theme_color_override("font_color", Color("4a2f1d"))
	realm_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	box.add_child(realm_label)
	sprite = TextureRect.new()
	sprite.texture = load("res://art/van_sinh_thien.png")
	sprite.custom_minimum_size = Vector2(450, 540)
	sprite.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	sprite.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	box.add_child(sprite)
	qi_label = Label.new()
	qi_label.add_theme_font_size_override("font_size", 36)
	qi_label.add_theme_color_override("font_color", Color("4a2f1d"))
	qi_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	box.add_child(qi_label)
	var tap := Button.new()
	tap.text = "Thiền định (+1 linh khí)"
	tap.custom_minimum_size = Vector2(0, 110)
	tap.pressed.connect(func(): qi += 1.0; _refresh())
	box.add_child(tap)
	breakthrough_btn = Button.new()
	breakthrough_btn.custom_minimum_size = Vector2(0, 110)
	breakthrough_btn.pressed.connect(_breakthrough)
	box.add_child(breakthrough_btn)
	var t := Timer.new()
	t.wait_time = 1.0
	t.autostart = true
	t.timeout.connect(func(): qi += rate; _refresh(); _save())
	add_child(t)

func _breakthrough() -> void:
	if realm < REALMS.size() - 1 and qi >= REALMS[realm]["need"]:
		qi -= REALMS[realm]["need"]
		realm += 1
		rate *= 2.0
		sprite.texture = load("res://art/van_sinh_cuoi_to.png")
		await get_tree().create_timer(1.2).timeout
		sprite.texture = load("res://art/van_sinh_thien.png")
		_refresh()

func _refresh() -> void:
	realm_label.text = REALMS[realm]["name"]
	qi_label.text = "Linh khí: %d  (+%.0f/giây)" % [int(qi), rate]
	if realm >= REALMS.size() - 1:
		breakthrough_btn.text = "Đã đạt cảnh giới cao nhất của bản thử"
		breakthrough_btn.disabled = true
	else:
		var need: float = REALMS[realm]["need"]
		breakthrough_btn.text = "Đột phá (cần %d linh khí)" % int(need)
		breakthrough_btn.disabled = qi < need

func _save() -> void:
	var c := ConfigFile.new()
	c.set_value("s", "qi", qi)
	c.set_value("s", "realm", realm)
	c.set_value("s", "rate", rate)
	c.set_value("s", "time", Time.get_unix_time_from_system())
	c.save(SAVE_PATH)

func _load() -> void:
	var c := ConfigFile.new()
	if c.load(SAVE_PATH) != OK:
		return
	qi = c.get_value("s", "qi", 0.0)
	realm = c.get_value("s", "realm", 0)
	rate = c.get_value("s", "rate", 1.0)
	var away: float = Time.get_unix_time_from_system() - float(c.get_value("s", "time", Time.get_unix_time_from_system()))
	qi += rate * clampf(away, 0.0, OFFLINE_CAP)
