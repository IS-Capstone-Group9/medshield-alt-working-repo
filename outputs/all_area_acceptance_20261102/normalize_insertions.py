from pathlib import Path
p=Path('docs/chapters/MedShield_Chapter_4_5_Revised_20261016.md')
b=p.read_bytes()
for start,end in [(b'### 4.0.21 ',b'### 4.1 Historical source correction'),(b'**Delivery-area update',b'The current available-data DSS'),(b'**Delivery-area follow-up',b'1. Use the current original-source population')]:
    i=b.index(start);j=b.index(end,i)
    block=b[i:j];normalized='\r\n'.join(block.decode('utf-8').splitlines()).encode('utf-8')+b'\r\n'
    b=b[:i]+normalized+b[j:]
p.write_bytes(b)
print('Normalized only the three new manuscript insertions; original bytes outside them preserved.')
