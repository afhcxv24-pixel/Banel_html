# ===============================================
# من stravex_spam.py و main.py
# ===============================================

import random
from stravex_crypto import encrypt_packet, dec_to_hex

def xBunnEr():
    """صورة رمزية عشوائية"""
    bN = [902000306, 902000305, 902000003, 902000016, 902000017, 902000019, 
          902000020, 902000021, 902000023, 902000070, 902000087, 902000108, 
          902000011, 902049020, 902049018, 902049017, 902049016, 902049015, 
          902049003, 902033016, 902033017, 902033018, 902048018]
    return random.choice(bN)

def create_varint_field(field_number, value):
    field_header = (field_number << 3) | 0
    return encode_varint(field_header) + encode_varint(value)

def create_length_delimited_field(field_number, value):
    field_header = (field_number << 3) | 2
    encoded_value = value.encode() if isinstance(value, str) else value
    return encode_varint(field_header) + encode_varint(len(encoded_value)) + encoded_value

def create_protobuf(fields):
    packet = bytearray()
    for field, value in fields.items():
        if isinstance(value, dict):
            nested_packet = create_protobuf(value)
            packet.extend(create_length_delimited_field(field, nested_packet))
        elif isinstance(value, int):
            packet.extend(create_varint_field(field, value))
        elif isinstance(value, str) or isinstance(value, bytes):
            packet.extend(create_length_delimited_field(field, value))
    return packet

def encode_varint(number):
    if number < 0:
        return b''
    encoded_bytes = []
    while True:
        byte = number & 0x7F
        number >>= 7
        if number:
            byte |= 0x80
        encoded_bytes.append(byte)
        if not number:
            break
    return bytes(encoded_bytes)

def generate_packet(packet, packet_type, key, iv):
    encrypted = encrypt_packet(packet, key, iv)
    header_len = dec_to_hex(len(encrypted) // 2)
    
    if len(header_len) == 2:
        header = packet_type + "000000"
    elif len(header_len) == 3:
        header = packet_type + "00000"
    elif len(header_len) == 4:
        header = packet_type + "0000"
    elif len(header_len) == 5:
        header = packet_type + "000"
    else:
        header = packet_type + "000000"
    
    return bytes.fromhex(header + header_len + encrypted)

def create_squad(mode=3, key=ENCRYPTION_KEY, iv=ENCRYPTION_IV):
    """إنشاء فريق جديد (من main.py)"""
    fields = {
        1: 1,
        2: {
            2: "\u0001",
            3: mode - 1,
            4: 1,
            5: "en",
            9: 1,
            11: 1,
            13: 1,
            14: {2: 5756, 6: 11, 8: "1.111.5", 9: 2, 10: 4}
        }
    }
    return generate_packet(str(create_protobuf(fields).hex()), '0515', key, iv)

def change_squad_mode(mode, uid, key=ENCRYPTION_KEY, iv=ENCRYPTION_IV):
    """تغيير وضع الفريق (من main.py)"""
    fields = {
        1: 17,
        2: {1: int(uid), 2: 1, 3: int(mode - 1), 4: 62, 5: "\u001a", 8: 5, 13: 329}
    }
    return generate_packet(str(create_protobuf(fields).hex()), '0515', key, iv)

def invite_to_squad(target_uid, key=ENCRYPTION_KEY, iv=ENCRYPTION_IV):
    """دعوة لاعب إلى الفريق (من main.py)"""
    fields = {1: 2, 2: {1: int(target_uid), 2: "ME", 4: 1}}
    return generate_packet(str(create_protobuf(fields).hex()), '0515', key, iv)

def leave_squad(uid=11037044965, key=ENCRYPTION_KEY, iv=ENCRYPTION_IV):
    """مغادرة الفريق (من main.py)"""
    fields = {1: 7, 2: {1: int(uid)}}
    return generate_packet(str(create_protobuf(fields).hex()), '0515', key, iv)

def join_squad_by_code(code, key=ENCRYPTION_KEY, iv=ENCRYPTION_IV):
    """الانضمام إلى فريق بكود (من stravex_spam.py)"""
    fields = {
        1: 4,
        2: {
            4: bytes.fromhex("01090a0b121920"),
            5: str(code),
            6: 6,
            8: 1,
            9: {2: 800, 6: 11, 8: "1.111.1", 9: 5, 10: 1}
        }
    }
    return generate_packet(str(create_protobuf(fields).hex()), '0515', key, iv)

def spam_squad_join(target_uid, key=ENCRYPTION_KEY, iv=ENCRYPTION_IV):
    """سبام طلبات انضمام للفريق (من stravex_spam.py)"""
    fields = {
        1: 33,
        2: {
            1: int(target_uid), 2: "ME", 3: 1, 4: 1, 7: 330, 8: 19459, 9: 100,
            12: 1, 16: 1, 17: {2: 94, 6: 11, 8: "1.111.5", 9: 3, 10: 2},
            18: 201, 23: {2: 1, 3: 1}, 24: xBunnEr(), 26: {}, 28: {}
        }
    }
    return generate_packet(str(create_protobuf(fields).hex()), '0515', key, iv)