# ===============================================
# من stravex_spam.py
# ===============================================

from stravex_crypto import ENCRYPTION_KEY, ENCRYPTION_IV
from squad_spam import generate_packet, create_protobuf, xBunnEr

def ArA_CoLor():
    """لون عشوائي"""
    colors = ["32CD32", "00BFFF", "00FA9A", "90EE90", "FF4500", "FF6347", 
              "FF69B4", "FF8C00", "FFD700", "FFA07A"]
    return random.choice(colors)

def open_room(key=ENCRYPTION_KEY, iv=ENCRYPTION_IV):
    """فتح غرفة جديدة (من stravex_spam.py)"""
    fields = {
        1: 2,
        2: {
            1: 1, 2: 15, 3: 5, 4: "STRAVEX", 5: "1", 6: 12, 7: 1, 8: 1, 9: 1,
            11: 1, 12: 2, 14: 36981056,
            15: {1: "IDC3", 2: 126, 3: "ME"},
            16: "\u0001\u0003\u0004\u0007\t\n\u000b\u0012\u000f\u000e\u0016\u0019\u001a \u001d",
            18: 2368584, 27: 1, 34: "\u0000\u0001", 40: "en", 48: 1,
            49: {1: 21},
            50: {1: 36981056, 2: 2368584, 5: 2}
        }
    }
    return generate_packet(str(create_protobuf(fields).hex()), '0E15', key, iv)

def join_room(room_id, key=ENCRYPTION_KEY, iv=ENCRYPTION_IV):
    """الانضمام إلى غرفة (من stravex_spam.py)"""
    fields = {
        1: 3,
        2: {
            1: int(room_id),
            8: {1: "IDC1", 2: 3000, 3: "ME"},
            9: "\x01\t\n\x12\x19 ",
            10: 1,
            12: b"\xff\xff\xff\xff\xff\xff\xff\xff\xff\x01\xff\xff\xff\xff\xff\xff\xff\xff\xff\x01",
            13: 3, 14: 3, 16: "ME"
        }
    }
    return generate_packet(str(create_protobuf(fields).hex()), '0E10', key, iv)

def leave_room(room_id, key=ENCRYPTION_KEY, iv=ENCRYPTION_IV):
    """مغادرة الغرفة (من stravex_spam.py)"""
    fields = {1: 6, 2: {1: int(room_id)}}
    return generate_packet(str(create_protobuf(fields).hex()), '0E15', key, iv)

def spam_room_join(target_uid, key=ENCRYPTION_KEY, iv=ENCRYPTION_IV):
    """إرسال طلب انضمام إلى غرفة اللاعب (من stravex_spam.py)"""
    fields = {1: 22, 2: {1: int(target_uid)}}
    return generate_packet(str(create_protobuf(fields).hex()), '0E15', key, iv)

def spam_room_with_name(target_uid, room_id, name="STRAVEX", key=ENCRYPTION_KEY, iv=ENCRYPTION_IV):
    """سبام الغرفة مع اسم مخصص (من stravex_spam.py)"""
    fields = {
        1: 78,
        2: {
            1: int(room_id),
            2: f"[{ArA_CoLor()}]{name}",
            3: {2: 1, 3: 1},
            4: 330, 5: 1, 6: 201, 10: xBunnEr(), 11: int(target_uid), 12: 1
        }
    }
    return generate_packet(str(create_protobuf(fields).hex()), '0E15', key, iv)