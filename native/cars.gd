extends Node3D
var library=[]
var axles=[]
var paint
var chassis
var wheels=0.0

func load_parts():
	var f=FileAccess.open("res://art/coupe.bin", FileAccess.READ)
	while f.get_position()<f.get_length():
		var id=f.get_32()
		var axle=f.get_32()
		var n=f.get_32()
		var count=f.get_32()
		var a=[]
		a.resize(Mesh.ARRAY_MAX)
		a[Mesh.ARRAY_VERTEX]=f.get_buffer(n*12).to_vector3_array()
		a[Mesh.ARRAY_NORMAL]=f.get_buffer(n*12).to_vector3_array()
		a[Mesh.ARRAY_INDEX]=f.get_buffer(count*4).to_int32_array()
		var mesh=ArrayMesh.new()
		mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES,a)
		library.append([id,axle,mesh])

func setup(parts,color):
	chassis=Node3D.new()
	add_child(chassis)
	for z in [-1.492,1.314]:
		var pivot=Node3D.new()
		add_child(pivot)
		pivot.position=Vector3(0,.384,z)
		axles.append(pivot)
	for part in parts:
		var id=part[0]
		var obj=MeshInstance3D.new()
		obj.mesh=part[2]
		var m=StandardMaterial3D.new()
		m.albedo_color={1:Color("253441"),9:Color("111820"),11:color,13:Color("ff1224"),14:Color("e3f7ff"),16:Color("c6440b"),21:Color("a7b5c0")}.get(id,Color("202329"))
		m.metallic=.67 if id in [1,11,21] else .15
		m.roughness=.14 if id in [1,11] else (.8 if id==19 else .32)
		if id==11: paint=m
		if id in [13,14]:
			m.emission_enabled=true
			m.emission=m.albedo_color
			m.emission_energy_multiplier=2.2
		obj.material_override=m
		if part[1]:
			var pivot=axles[part[1]-1]
			pivot.add_child(obj)
			obj.position=-pivot.position
		else: chassis.add_child(obj)

func animate(distance,turn,braking):
	wheels=fmod(wheels-distance/.384,TAU)
	for a in axles: a.rotation.x=wheels
	axles[0].rotation.y=-turn*.2
	chassis.rotation.z=lerpf(chassis.rotation.z,-turn*.036,.18)
	chassis.rotation.x=lerpf(chassis.rotation.x,-.022 if braking else 0.0,.13)
