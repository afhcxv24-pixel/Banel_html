# ===============================================
# من main.py و stravex_crypto.py
# ===============================================

from Crypto.Cipher import AES
from Crypto.Util.Padding import pad, unpad

# المفاتيح الثابتة (من main.py)
ENCRYPTION_KEY = bytes([89, 103, 38, 116, 99, 37, 68, 69, 117, 104, 54, 37, 90, 99, 94, 56])
ENCRYPTION_IV = bytes([54, 111, 121, 90, 68, 114, 50, 50, 69, 51, 121, 99, 104, 106, 77, 37])

def encrypt_packet(plain_text, key=ENCRYPTION_KEY, iv=ENCRYPTION_IV):
    """تشفير حزمة (من main.py)"""
    plain_text_bytes = bytes.fromhex(plain_text)
    cipher = AES.new(key, AES.MODE_CBC, iv)
    cipher_text = cipher.encrypt(pad(plain_text_bytes, AES.block_size))
    return cipher_text.hex()

def decrypt_packet(cipher_text, key=ENCRYPTION_KEY, iv=ENCRYPTION_IV):
    """فك تشفير حزمة (من main.py)"""
    cipher_text_bytes = bytes.fromhex(cipher_text)
    cipher = AES.new(key, AES.MODE_CBC, iv)
    plain_text = unpad(cipher.decrypt(cipher_text_bytes), AES.block_size)
    return plain_text.hex()

def encrypt_api(plain_text):
    """تشفير API (من main.py)"""
    return encrypt_packet(plain_text, ENCRYPTION_KEY, ENCRYPTION_IV)

def decrypt_api(cipher_text):
    """فك تشفير API (من main.py)"""
    return decrypt_packet(cipher_text, ENCRYPTION_KEY, ENCRYPTION_IV)

def Encrypt_ID(number):
    """تشفير UID (من main.py - Encrypt_ID)"""
    number = int(number)
    encoded_bytes = []
    while True:
        byte = number & 0x7F
        number >>= 7
        if number:
            byte |= 0x80
        encoded_bytes.append(byte)
        if not number:
            break
    return bytes(encoded_bytes).hex()

def Decrypt(encoded_bytes):
    """فك تشفير UID (من main.py - Decrypt)"""
    encoded_bytes = bytes.fromhex(encoded_bytes)
    number = 0
    shift = 0
    for byte in encoded_bytes:
        value = byte & 0x7F
        number |= value << shift
        shift += 7
        if not byte & 0x80:
            break
    return number

def dec_to_hex(ask):
    """تحويل رقم إلى هكس (من main.py)"""
    ask_result = hex(ask)
    final_result = str(ask_result)[2:]
    if len(final_result) == 1:
        final_result = "0" + final_result
    return final_result