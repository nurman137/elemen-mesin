"""Membangun ElemenMesin.xlsx - kalkulator elemen mesin ala MITCalc (rumus hidup di Excel)."""
import re
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation

wb = Workbook()
IN_FILL = PatternFill("solid", fgColor="FFF2CC")
OUT_FILL = PatternFill("solid", fgColor="E2EFDA")
HEAD_FILL = PatternFill("solid", fgColor="1F4E78")
SEC_FILL = PatternFill("solid", fgColor="D9E1F2")
thin = Side(style="thin", color="BFBFBF")
BOX = Border(left=thin, right=thin, top=thin, bottom=thin)

def sheet(title, heading, rows, notes=None):
    ws = wb.create_sheet(title)
    ws.column_dimensions["A"].width = 46
    ws.column_dimensions["B"].width = 16
    ws.column_dimensions["C"].width = 10
    ws.column_dimensions["D"].width = 70
    ws["A1"] = heading
    ws["A1"].font = Font(bold=True, size=14, color="FFFFFF")
    for c in "ABCD":
        ws[f"{c}1"].fill = HEAD_FILL
    ws["A2"] = "Sel kuning = INPUT (ubah)   |   Sel hijau = HASIL (rumus, jangan diubah)"
    ws["A2"].font = Font(italic=True, size=9)
    addr, r = {}, 4
    # pass 1: alamat
    rr = 4
    for row in rows:
        if row[0] != "sec":
            addr[row[1]] = f"B{rr}"
        rr += 1
    for row in rows:
        kind = row[0]
        if kind == "sec":
            ws.cell(r, 1, row[1]).font = Font(bold=True)
            for c in range(1, 5):
                ws.cell(r, c).fill = SEC_FILL
        else:
            _, key, label, val, unit, note = (list(row) + [""])[:6]
            ws.cell(r, 1, label)
            if isinstance(val, str) and val.startswith("="):
                val = re.sub(r"\{(\w+)\}", lambda m: addr[m.group(1)], val)
            cell = ws.cell(r, 2, val)
            cell.border = BOX
            cell.alignment = Alignment(horizontal="right")
            if kind == "in":
                cell.fill = IN_FILL
                cell.font = Font(color="0000FF")
            else:
                cell.fill = OUT_FILL
                cell.font = Font(bold=True)
            cell.number_format = "0.000" if kind == "out" else "General"
            ws.cell(r, 3, unit)
            ws.cell(r, 4, note).font = Font(size=9, color="595959")
        r += 1
    if notes:
        r += 1
        for n in notes:
            ws.cell(r, 1, n).font = Font(size=9, italic=True)
            r += 1
    ws.freeze_panes = "A4"
    return ws

# ---- Petunjuk ----
ws0 = wb.active
ws0.title = "Petunjuk"
ws0.column_dimensions["A"].width = 110
lines = [
 ("KALKULATOR ELEMEN MESIN (gaya MITCalc, berbasis Excel)", True),
 ("", False),
 ("Cara pakai: pilih sheet, ubah sel KUNING (input). Sel HIJAU dihitung otomatis dengan rumus Excel.", False),
 ("Sheet: Poros, Baut, RodaGigi, Bantalan, Pasak, Pegas, Sabuk.", False),
 ("Semua satuan SI: N, mm, MPa, Nm, kW, rpm.", False),
 ("", False),
 ("CATATAN PENTING: ini alat bantu perhitungan awal (preliminary) berbasis rumus buku teks.", True),
 ("Bukan pengganti standar (ISO 6336, ISO 281, VDI 2230, dst.) untuk desain final / keselamatan. Verifikasi hasil.", False),
 ("Rumus: Shigley's Mechanical Engineering Design, Sularso & Suga (Dasar Perencanaan & Pemilihan Elemen Mesin), Juvinall.", False),
]
for i, (t, b) in enumerate(lines, 1):
    ws0.cell(i, 1, t).font = Font(bold=b, size=14 if i == 1 else 11)
    ws0.cell(i, 1).alignment = Alignment(wrap_text=True)

# ---- Poros ----
sheet("Poros", "POROS - diameter minimum (teori geser maksimum / Tresca)", [
 ("sec", "Data beban"),
 ("in","P","Daya yang ditransmisikan",7.5,"kW"),
 ("in","n","Putaran",1450,"rpm"),
 ("in","M","Momen lentur maksimum",60,"Nm","Dari diagram momen lentur"),
 ("in","Kt","Faktor kejut/beban (puntir)",1.5,"-","1.0 halus; 1.5-2.0 kejut ringan; 2-3 kejut berat"),
 ("sec", "Material"),
 ("in","Sy","Tegangan luluh bahan",350,"MPa","mis. AISI 1045 ~ 350-530; S45C ~ 350"),
 ("in","SF","Faktor keamanan",2.5,"-"),
 ("sec", "Hasil"),
 ("out","T","Torsi T = 9549 P / n","=9549*{P}/{n}","Nm"),
 ("out","Me","Momen ekivalen sqrt(M^2+(Kt T)^2)","=SQRT({M}^2+({Kt}*{T})^2)","Nm"),
 ("out","tau","Tegangan geser izin = Sy/(2 SF)","={Sy}/(2*{SF})","MPa"),
 ("out","d","Diameter poros minimum","=(16*{Me}*1000/(PI()*{tau}))^(1/3)","mm","d^3 = 16 Me / (pi * tau_izin)"),
 ("in","dp","Diameter standar yang dipakai",40,"mm","Pilih ukuran standar >= d minimum"),
 ("out","tact","Tegangan geser aktual","=16*{Me}*1000/(PI()*{dp}^3)","MPa"),
 ("out","SFa","Faktor keamanan aktual","={Sy}/(2*{tact})","-"),
 ("out","ok","Status",'=IF({dp}>={d},"AMAN","TIDAK AMAN - perbesar diameter")',""),
], ["Belum termasuk kelelahan (fatigue), konsentrasi tegangan alur pasak, dan defleksi/kecepatan kritis."])

# ---- Baut ----
sheet("Baut", "BAUT - tegangan tarik & torsi pengencangan", [
 ("sec","Data"),
 ("in","F","Beban aksial eksternal per baut",8000,"N"),
 ("in","d","Diameter nominal (mis. M12)",12,"mm"),
 ("in","p","Pitch ulir (M12 kasar = 1.75)",1.75,"mm","M8:1.25 M10:1.5 M12:1.75 M16:2 M20:2.5"),
 ("in","Sy","Kekuatan luluh baut",640,"MPa","Kelas 4.8:320  8.8:640  10.9:940  12.9:1100"),
 ("in","pre","Preload sebagai fraksi dari Sy*As",0.75,"-","Tersambung ulang 0.75; permanen 0.9"),
 ("in","K","Koefisien torsi (nut factor)",0.2,"-","0.2 kering; 0.15 berminyak"),
 ("sec","Hasil"),
 ("out","As","Luas tegangan tarik As = pi/4 (d-0.9382p)^2","=PI()/4*({d}-0.9382*{p})^2","mm2"),
 ("out","sig","Tegangan tarik = F/As","={F}/{As}","MPa"),
 ("out","SF","Faktor keamanan thd luluh","={Sy}/{sig}","-"),
 ("out","Fi","Preload Fi","={pre}*{As}*{Sy}","N"),
 ("out","Tq","Torsi pengencangan T = K Fi d","={K}*{Fi}*{d}/1000","Nm"),
 ("out","ok","Status",'=IF({SF}>=2,"AMAN (SF>=2)","PERIKSA - SF rendah")',""),
])

# ---- Roda gigi ----
sheet("RodaGigi", "RODA GIGI LURUS - kekuatan lentur (Lewis + faktor kecepatan Barth)", [
 ("sec","Data"),
 ("in","P","Daya",7.5,"kW"),
 ("in","n1","Putaran pinion",1450,"rpm"),
 ("in","z1","Jumlah gigi pinion",20,"-"),
 ("in","z2","Jumlah gigi roda gigi besar",60,"-"),
 ("in","m","Modul",5,"mm"),
 ("in","b","Lebar gigi",50,"mm","Biasanya 8-12 x modul"),
 ("in","sa","Tegangan lentur izin bahan",200,"MPa","mis. baja S45C normal ~ 200-300; besi cor ~ 60-100"),
 ("in","Ka","Faktor beban lebih/aplikasi",1.25,"-"),
 ("sec","Geometri"),
 ("out","i","Rasio transmisi","={z2}/{z1}","-"),
 ("out","n2","Putaran roda besar","={n1}/{i}","rpm"),
 ("out","d1","Diameter jarak bagi pinion","={m}*{z1}","mm"),
 ("out","d2","Diameter jarak bagi roda besar","={m}*{z2}","mm"),
 ("out","a","Jarak sumbu poros","=({d1}+{d2})/2","mm"),
 ("sec","Gaya & tegangan"),
 ("out","v","Kecepatan keliling","=PI()*{d1}*{n1}/60000","m/s"),
 ("out","Ft","Gaya tangensial Ft = 1000 P / v","=1000*{P}/{v}","N"),
 ("out","Kv","Faktor kecepatan Barth 3.05/(3.05+v)","=3.05/(3.05+{v})","-"),
 ("out","Y1","Faktor bentuk Lewis pinion (20 deg)","=0.154-0.912/{z1}","-"),
 ("out","Y2","Faktor bentuk Lewis roda besar","=0.154-0.912/{z2}","-"),
 ("out","s1","Tegangan lentur pinion = Ka Ft/(Kv b m Y)","={Ka}*{Ft}/({Kv}*{b}*{m}*{Y1})","MPa"),
 ("out","s2","Tegangan lentur roda besar","={Ka}*{Ft}/({Kv}*{b}*{m}*{Y2})","MPa"),
 ("out","SF1","Faktor keamanan pinion","={sa}/{s1}","-"),
 ("out","SF2","Faktor keamanan roda besar","={sa}/{s2}","-"),
 ("out","ok","Status",'=IF(MIN({SF1},{SF2})>=1,"AMAN","TIDAK AMAN - naikkan modul/lebar")',""),
], ["Perlu pengecekan tegangan kontak (pitting) terpisah. Gigi minimum tanpa undercut 20 deg: z >= 17."])

# ---- Bantalan ----
sheet("Bantalan", "BANTALAN GELINDING - umur L10", [
 ("sec","Data"),
 ("in","C","Kapasitas beban dinamis C (katalog)",25500,"N","mis. 6205: 14.8 kN; 6306: 28.1 kN"),
 ("in","Fr","Beban radial",3000,"N"),
 ("in","Fa","Beban aksial",500,"N"),
 ("in","X","Faktor X",0.56,"-","Dari katalog (Fa/Fr > e)"),
 ("in","Y","Faktor Y",1.6,"-","Dari katalog; bila Fa/Fr <= e: X=1, Y=0"),
 ("in","n","Putaran",1450,"rpm"),
 ("in","pexp","Eksponen umur p",3,"-","3 bola; 10/3 rol"),
 ("in","Lreq","Umur diminta",20000,"jam","Mesin umum 8 jam/hari ~ 20000 jam"),
 ("sec","Hasil"),
 ("out","Pe","Beban ekuivalen P = X Fr + Y Fa","={X}*{Fr}+{Y}*{Fa}","N"),
 ("out","L10","Umur L10","=({C}/{Pe})^{pexp}","juta putaran"),
 ("out","L10h","Umur L10h","={L10}*1000000/(60*{n})","jam"),
 ("out","ok","Status",'=IF({L10h}>={Lreq},"AMAN","UMUR KURANG - pilih bantalan lebih besar")',""),
])

# ---- Pasak ----
sheet("Pasak", "PASAK (KEY) - geser & tumpu", [
 ("sec","Data"),
 ("in","T","Torsi",50,"Nm"),
 ("in","d","Diameter poros",30,"mm"),
 ("in","b","Lebar pasak",8,"mm"),
 ("in","h","Tinggi pasak",7,"mm"),
 ("in","L","Panjang efektif pasak",35,"mm"),
 ("in","Sy","Kekuatan luluh bahan pasak",350,"MPa","mis. S45C"),
 ("in","SF","Faktor keamanan",2,"-"),
 ("sec","Hasil"),
 ("out","F","Gaya pada pasak F = 2T/d","=2*{T}*1000/{d}","N"),
 ("out","tau","Tegangan geser = F/(b L)","={F}/({b}*{L})","MPa"),
 ("out","sb","Tegangan tumpu = F/((h/2) L)","={F}/(({h}/2)*{L})","MPa"),
 ("out","ta","Geser izin = 0.577 Sy / SF","=0.577*{Sy}/{SF}","MPa"),
 ("out","sa","Tumpu izin = Sy / SF","={Sy}/{SF}","MPa"),
 ("out","Lmin","Panjang pasak minimum (kritis)","=MAX({F}/({b}*{ta}),{F}/(({h}/2)*{sa}))","mm"),
 ("out","ok","Status",'=IF(AND({tau}<={ta},{sb}<={sa}),"AMAN","TIDAK AMAN - perpanjang pasak")',""),
])

# ---- Pegas ----
sheet("Pegas", "PEGAS ULIR TEKAN", [
 ("sec","Data"),
 ("in","dw","Diameter kawat",3,"mm"),
 ("in","D","Diameter rata-rata lilitan",24,"mm"),
 ("in","N","Jumlah lilitan aktif",8,"-"),
 ("in","G","Modulus geser",79300,"MPa","Baja 79300; kawat piano 80000"),
 ("in","F","Gaya kerja",150,"N"),
 ("in","Ssy","Tegangan geser izin",600,"MPa","~0.45 x tegangan tarik putus kawat"),
 ("sec","Hasil"),
 ("out","C","Indeks pegas C = D/d","={D}/{dw}","-","Disarankan 4 - 12"),
 ("out","Kw","Faktor Wahl","=(4*{C}-1)/(4*{C}-4)+0.615/{C}","-"),
 ("out","tau","Tegangan geser = Kw 8 F D /(pi d^3)","={Kw}*8*{F}*{D}/(PI()*{dw}^3)","MPa"),
 ("out","k","Kekakuan k = G d^4 /(8 D^3 N)","={G}*{dw}^4/(8*{D}^3*{N})","N/mm"),
 ("out","y","Defleksi y = F/k","={F}/{k}","mm"),
 ("out","SF","Faktor keamanan","={Ssy}/{tau}","-"),
 ("out","ok","Status",'=IF({SF}>=1.2,"AMAN","TIDAK AMAN")',""),
])

# ---- Sabuk ----
sheet("Sabuk", "TRANSMISI SABUK (datar/V - perhitungan geometri & tarikan)", [
 ("sec","Data"),
 ("in","P","Daya",5.5,"kW"),
 ("in","n1","Putaran puli penggerak",1450,"rpm"),
 ("in","D1","Diameter puli penggerak",100,"mm"),
 ("in","D2","Diameter puli digerakkan",250,"mm"),
 ("in","C","Jarak sumbu",450,"mm"),
 ("in","mu","Koefisien gesek efektif",0.3,"-","Datar karet ~0.3; V ~ mu/sin(beta/2) efektif lebih tinggi"),
 ("sec","Hasil"),
 ("out","i","Rasio","={D2}/{D1}","-"),
 ("out","n2","Putaran puli digerakkan","={n1}/{i}","rpm"),
 ("out","v","Kecepatan sabuk","=PI()*{D1}*{n1}/60000","m/s"),
 ("out","th","Sudut kontak puli kecil","=PI()-2*ASIN(({D2}-{D1})/(2*{C}))","rad"),
 ("out","thd","Sudut kontak puli kecil","=DEGREES({th})","deg"),
 ("out","Ls","Panjang sabuk","=2*{C}+PI()/2*({D1}+{D2})+({D2}-{D1})^2/(4*{C})","mm"),
 ("out","Fe","Gaya efektif Fe = 1000 P / v","=1000*{P}/{v}","N"),
 ("out","r","Rasio tarikan T1/T2 = e^(mu theta)","=EXP({mu}*{th})","-"),
 ("out","T2","Tarikan sisi kendor T2","={Fe}/({r}-1)","N"),
 ("out","T1","Tarikan sisi tegang T1","={T2}*{r}","N"),
 ("out","ok","Cek kecepatan",'=IF({v}<=30,"OK (v<=30 m/s)","Terlalu cepat untuk sabuk-V biasa")',""),
], ["Pilih penampang sabuk-V & jumlah sabuk dari katalog (kapasitas daya per sabuk)."])

wb.save("/home/user/elemen-mesin/ElemenMesin.xlsx")
print("ok")
