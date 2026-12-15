"""Run from repo root with blender -b -P scripts/pack-people.py.
Convert the supplied FBX and glTF files to joint-weighted WebGL mesh buffers.
Coordinates use metres, Y up and -Z forward. The 24-byte vertex record is
position, normal, UV, two joint IDs, weight of the first joint and surface ID.
"""
import bpy
import struct
import os
import json
from pathlib import Path
from mathutils import Vector

def vec(p):
    return p.x, p.z, -p.y

bones = ['pelvis','spine_01','spine_02','spine_03','neck_01','Head']
for side in ('l','r'):
    bones.extend([n+'_'+side for n in ('upperarm','lowerarm','hand','thigh','calf','foot')])

def reduce_joint(name):
    if name in bones:
        return bones.index(name)
    if name.startswith('clavicle'):
        return 3
    if name.startswith('ball'):
        return 11 if name.endswith('_l') else 17
    return 8 if name.endswith('_l') else 14

def influences(mesh, vertex):
    total = {}
    for group in vertex.groups:
        joint = reduce_joint(mesh.vertex_groups[group.group].name)
        total[joint] = total.get(joint,0)+group.weight
    ranked = sorted(total.items(),key=lambda item:-item[1])
    (a,u),(b,v) = (ranked+[(5,0),(5,0)])[:2]
    return a,b,round(255*u/max(u+v,.0001))

def pack(sex, hair):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath=os.path.abspath('Superhero_'+sex+'_FullBody.fbx'))
    skeleton = bpy.data.objects['Armature']
    joints = [vec(skeleton.matrix_world @ skeleton.data.bones[k].head_local) for k in bones]
    verts,indices,lookup,sections = [],[],{},[]
    def add(obj,mat):
        mesh=obj.data
        mesh.calc_loop_triangles()
        matrix=obj.matrix_world
        normals=matrix.to_3x3().inverted().transposed()
        flip=matrix.to_3x3().determinant()<0
        for tri in mesh.loop_triangles:
            for i in (reversed(tri.loops) if flip else tri.loops):
                loop=mesh.loops[i]
                v=mesh.vertices[loop.vertex_index]
                uv=mesh.uv_layers.active.data[i].uv
                key=(obj.name,v.index,round(uv.x,5),round(uv.y,5))
                if key not in lookup:
                    x,y,z=vec(matrix @ v.co)
                    n=vec((normals @ v.normal).normalized())
                    weights=influences(obj,v) if mat==0 else (5,5,255)
                    lookup[key]=len(verts)
                    verts.append(struct.pack('<3f3bx2H4B',x,y,z,*(round(127*k) for k in n),
                        *(round(min(1,max(0,t))*65535) for t in (uv.x,1-uv.y)),*weights,mat))
                indices.append(lookup[key])
    for obj in bpy.context.scene.objects:
        if obj.type=='MESH':
            add(obj,{'Eyes':1,'Eyebrows':2}.get(obj.name,0))
    sections.append(len(indices))
    for name in hair:
        before=set(bpy.context.scene.objects)
        bpy.ops.import_scene.gltf(filepath=os.path.abspath('Hair_'+name+'.gltf'))
        for obj in set(bpy.context.scene.objects)-before:
            if obj.type=='MESH':
                add(obj,3)
        sections.append(len(indices))
    assert len(verts)<65536
    data=struct.pack('<4I',len(verts),*sections)+b''.join(struct.pack('<3f',*p) for p in joints)
    data+=b''.join(verts)+struct.pack('<%dH'%len(indices),*indices)
    Path('models',sex.lower()+'.bin').write_bytes(data)
    print(sex,len(verts),sections,len(data))
pack('Male',['SimpleParted','Buzzed'])
pack('Female',['Long','Buns'])
