extends Node3D
var bench=Node3D.new()
var prop
var probe=ReflectionProbe.new()
var materials={}

func finish(color,metal=.28,rough=.39,light=false):
	if materials.has(color): return materials[color]
	var m=StandardMaterial3D.new()
	m.albedo_color=Color(color)
	m.metallic=metal
	m.roughness=rough
	m.emission_enabled=light
	m.emission=Color(color)
	m.emission_energy_multiplier=2.3
	materials[color]=m
	return m

func item(mesh,material,p,parent):
	var o=MeshInstance3D.new()
	o.mesh=mesh
	o.material_override=material
	o.position=p
	parent.add_child(o)
	return o

func slab(m,p,size,parent=self):
	var mesh=BoxMesh.new()
	mesh.size=size
	return item(mesh,m,p,parent)

func ring(m,p,inner,outer,parent):
	var t=TorusMesh.new()
	t.inner_radius=inner
	t.outer_radius=outer
	t.rings=48
	t.ring_segments=12
	var obj=item(t,m,p,parent)
	obj.rotation.x=PI/2
	return obj

func _ready():
	var iron=finish("202730",.62)
	var red=finish("c1371c")
	var chrome=finish("a4aeb9",.81,.22)
	var white=finish("e4f2ff",.05,.23,true)
	var gold=finish("ffa837",.22,.27,true)
	var wall=finish("535b63",.1,.69)
	var rubber=finish("101317",.06,.87)
	var floor_mat=finish("666d76",.32,.245)
	var im=Image.load_from_file("res://art/wall.jpg")
	im.generate_mipmaps()
	floor_mat.albedo_texture=ImageTexture.create_from_image(im)
	floor_mat.uv1_scale=Vector3(5,5,5)
	slab(floor_mat,Vector3(0,-.081,0),Vector3(21,.16,21))
	slab(iron,Vector3(0,6,0),Vector3(21,.24,21))
	for i in 4:
		var frame=Node3D.new()
		add_child(frame)
		frame.rotation.y=i*PI/2
		slab(wall,Vector3(0,3,-10),Vector3(20,6,.22),frame)
		slab(iron,Vector3(0,1,-9.8),Vector3(20,2,.19),frame)
		slab(red,Vector3(0,2.1,-9.76),Vector3(20,.22,.21),frame)
		for x in [-9,-6,-3,0,3,6,9]:
			slab(iron,Vector3(x,3,-9.54),Vector3(.23,6,.31),frame)
			slab(white,Vector3(x,2.6,-9.35),Vector3(.052,3.8,.044),frame)
		for j in 17:
			slab(chrome,Vector3(0,.14+j*.24,-9.27),Vector3(5.15,.22,.08),frame)
		slab(gold,Vector3(0,4.32,-9.23),Vector3(5.3,.064,.08),frame)
		var sign_label=Label3D.new()
		sign_label.text=["KHAT FARAR   /   01","PERFORMANCE","KF   /   MOTORSPORT","SERVICE   /   02"][i]
		sign_label.position=Vector3(0,5,-9.1)
		sign_label.font_size=84
		sign_label.pixel_size=.006
		frame.add_child(sign_label)
		for x in [-5,5]:
			slab(red,Vector3(x,.58,-8.32),Vector3(2.8,1.14,1.06),frame)
			slab(chrome,Vector3(x,1.18,-8.32),Vector3(2.87,.084,1.15),frame)
			for j in 5: slab(iron,Vector3(x,.23+j*.195,-7.77),Vector3(2.54,.038,.06),frame)
			for j in 4:
				var tire=ring(rubber,Vector3(x-.62+j*.41,1.57,-8.27),.21,.38,frame)
				tire.rotation=Vector3(0,0,PI/2)
				tire.scale.y=1.6
		slab(white,Vector3(0,4.85,-3.15),Vector3(6.45,.07,.155),frame)
		slab(white,Vector3(0,4.86,-3.57),Vector3(7.29,.07,.075),frame)
		slab(iron,Vector3(0,5.63,-3.33),Vector3(20,.45,.26),frame)
	for side in [-1,1]:
		slab(iron,Vector3(side*1.48,.004,0),Vector3(.23,.008,5.55))
		slab(gold,Vector3(side*1.64,.006,0),Vector3(.044,.008,5.55))
		for z in [-2.7,2.7]:
			var lamp=OmniLight3D.new()
			lamp.position=Vector3(side*2.85,3.28,z)
			lamp.light_color=Color("dfecff") if side==1 else Color("fff0d6")
			lamp.light_energy=2.0
			lamp.omni_range=8.5
			add_child(lamp)
	add_child(bench)
	bench.position=Vector3(0,1.08,0)
	probe.size=Vector3(19,8,19)
	probe.position.y=2.4
	probe.interior=true
	probe.box_projection=true
	probe.cull_mask=1
	add_child(probe)

func display(category,level):
	if prop:
		bench.remove_child(prop)
		prop.queue_free()
	prop=Node3D.new()
	bench.add_child(prop)
	bench.visible=category in [2,3]
	if not bench.visible: return
	var dark=finish("13181c",.15,.55)
	var steel=finish("becada",.83,.24)
	var accent=finish(["505e6a","cf4523","d4a348"][level])
	if category==2:
		ring(dark,Vector3.ZERO,.282,.346,prop)
		ring(accent,Vector3.ZERO,.269,.283,prop)
		for a in [-1.57,1.57,PI]:
			slab(steel,Vector3(sin(a),cos(a),0)*.164,Vector3(.062,.284,.037),prop).rotation.z=-a
		slab(dark,Vector3(0,0,.026),Vector3(.23,.16,.09),prop)
		slab(accent,Vector3(0,.314,.001),Vector3(.03,.065,.065),prop)
		if level>0:
			for side in [-1,1]: slab(accent,Vector3(side*.177,.047,-.053),Vector3(.055,.175,.03),prop)
	else:
		ring(steel,Vector3.ZERO,.163,.325,prop)
		ring(dark,Vector3.ZERO,.015,.201,prop)
		ring(accent,Vector3(0,0,.05),.181,.194,prop)
		for i in 10+level*3:
			var a=TAU*i/(10+level*3)
			slab(steel,Vector3(sin(a)*.094,cos(a)*.094,.071),Vector3(.019,.151,.039),prop).rotation.z=-a+.31
		slab(steel,Vector3(.163,.237,0),Vector3(.34,.134,.138),prop)
		ring(accent,Vector3(.34,.237,0),.067,.086,prop).rotation=Vector3(0,0,PI/2)
