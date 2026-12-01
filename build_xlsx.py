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
    return ws, addr

# ---- Petunjuk ----
ws0 = wb.active
ws0.title = "Petunjuk"
ws0.column_dimensions["A"].width = 110
lines = [
 ("KALKULATOR ELEMEN MESIN (gaya MITCalc, berbasis Excel)", True),
 ("", False),
 ("Cara pakai: pilih sheet, ubah sel KUNING (input). Sel HIJAU dihitung otomatis dengan rumus Excel.", False),
 ("Sheet: Poros, Baut, RodaGigi, Bantalan, Pasak, Pegas, Sabuk, SabukV, Rantai, PegasTarik, PegasTorsi, Las, Balok, GigiMiring, GigiKerucut, GigiCacing, BantalanLuncur, Kopling, PegasCakram, Rem, Planetari, SabukTiming, PorosLuwes, Cam, BatangTorsi, UlirDaya, PorosEngkol, RodaGila, PakuKeling, SambunganTekan, Spline, Pena, LasTumpul, LasTorsi, BantalanLanjut, Pelumasan, Getaran, BejanaTekan, PorosTransmisi, GearTrain, PegasMajemuk, BautDinamis, NafKerucut, PegasKerucut.", False),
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


# ================= Helper tabel katalog =================
def put_table(ws, row, col, headers, data, widths=None, editable=True):
    for j, h in enumerate(headers):
        c = ws.cell(row, col + j, h)
        c.font = Font(bold=True, color="FFFFFF"); c.fill = HEAD_FILL; c.border = BOX
        c.alignment = Alignment(wrap_text=True, horizontal="center")
    for i, rowv in enumerate(data, 1):
        for j, v in enumerate(rowv):
            c = ws.cell(row + i, col + j, v); c.border = BOX
            if isinstance(v, str) and v.startswith("="):
                c.fill = OUT_FILL; c.number_format = "0.00"
            elif editable:
                c.fill = IN_FILL; c.font = Font(color="0000FF")

APPS = [
 ("Beban halus (kipas, blower, pompa sentrifugal)", 1.0),
 ("Beban sedang (konveyor ringan, kompresor sentrifugal)", 1.2),
 ("Kejut sedang (pompa torak, mesin perkakas, mixer)", 1.4),
 ("Kejut berat (crusher, hoist, penggilingan)", 1.7),
]

# ---- Sabuk-V ----
ws, a = sheet("SabukV", "SABUK-V - pemilihan penampang, jumlah sabuk, panjang standar", [
 ("sec","Data"),
 ("in","P","Daya motor",5.5,"kW"),
 ("in","n1","Putaran puli penggerak",1450,"rpm"),
 ("in","app","Jenis beban (dropdown)",APPS[1][0],"","Tabel faktor servis di kanan (F21)"),
 ("in","sec","Penampang sabuk (dropdown)","B","","Z, A, B, C, D, E - lihat saran di bawah"),
 ("in","D1","Diameter puli kecil (jarak bagi)",140,"mm"),
 ("in","D2","Diameter puli besar",350,"mm"),
 ("in","C","Jarak sumbu perkiraan",600,"mm","Ideal: 0.7(D1+D2) s.d. 2(D1+D2)"),
 ("in","mu","Koefisien gesek karet-besi",0.3,"-"),
 ("in","beta","Sudut alur sabuk",40,"deg","Standar 40"),
 ("sec","Pemilihan"),
 ("out","fc","Faktor servis","=VLOOKUP({app},$F$22:$G$25,2,FALSE)","-"),
 ("out","Pd","Daya rencana Pd = fc x P","={fc}*{P}","kW"),
 ("out","sug","Saran penampang (perkiraan)","=INDEX($F$5:$F$10,MATCH({Pd},$L$5:$L$10,1))","","Perkiraan kasar; konfirmasi dengan diagram katalog pabrik"),
 ("out","idx","Baris katalog dipilih","=MATCH({sec},$F$5:$F$10,0)","-"),
 ("out","dmin","Diameter puli kecil minimum penampang","=INDEX($I$5:$I$10,{idx})","mm"),
 ("sec","Kinematika"),
 ("out","i","Rasio","={D2}/{D1}","-"),
 ("out","n2","Putaran puli besar","={n1}/{i}","rpm"),
 ("out","v","Kecepatan sabuk","=PI()*{D1}*{n1}/60000","m/s"),
 ("out","th","Sudut kontak puli kecil","=PI()-2*ASIN(({D2}-{D1})/(2*{C}))","rad"),
 ("out","thd","Sudut kontak puli kecil","=DEGREES({th})","deg","Minimum 120 deg"),
 ("sec","Daya per sabuk (model tarikan)"),
 ("out","mue","Gesek efektif mu / sin(beta/2)","={mu}/SIN(RADIANS({beta}/2))","-"),
 ("out","r","Rasio tarikan T1/T2 = e^(mue theta)","=EXP({mue}*{th})","-"),
 ("out","Tc","Tarikan sentrifugal Tc = m v^2","=INDEX($J$5:$J$10,{idx})*{v}^2","N"),
 ("out","T1a","Tarikan sisi tegang izin - Tc","=INDEX($K$5:$K$10,{idx})-{Tc}","N"),
 ("out","Pb","Daya per sabuk","=MAX(0,{T1a}*(1-1/{r})*{v}/1000)","kW"),
 ("out","Zb","Jumlah sabuk","=IF({Pb}>0,ROUNDUP({Pd}/{Pb},0),\"-\")","buah"),
 ("sec","Panjang sabuk"),
 ("out","Lc","Panjang hitung","=2*{C}+PI()/2*({D1}+{D2})+({D2}-{D1})^2/(4*{C})","mm"),
 ("out","Ls","Panjang standar terdekat (>= hitung)","=INDEX($N$5:$N$24,COUNTIF($N$5:$N$24,\"<\"&{Lc})+1)","mm","Dari tabel panjang pitch (kolom N)"),
 ("out","Ca","Jarak sumbu sebenarnya","=((2*{Ls}-PI()*({D1}+{D2}))+SQRT((2*{Ls}-PI()*({D1}+{D2}))^2-8*({D2}-{D1})^2))/8","mm"),
 ("sec","Pemeriksaan"),
 ("out","c1","Diameter puli kecil",'=IF({D1}>={dmin},"OK","TERLALU KECIL")',""),
 ("out","c2","Kecepatan sabuk",'=IF({v}<=30,"OK","TERLALU CEPAT")',""),
 ("out","c3","Sudut kontak",'=IF({thd}>=120,"OK","KURANG dari 120 deg")',""),
 ("out","ok","Status",'=IF(AND({c1}="OK",{c2}="OK",{c3}="OK"),"AMAN","PERIKSA butir di atas")',""),
], ["Katalog di kanan (kuning) bisa diedit sesuai katalog pabrik Anda. Model tarikan = estimasi, bukan rating resmi."])
ws.column_dimensions["F"].width = 46
for c in "GHIJKLM": ws.column_dimensions[c].width = 12
ws.column_dimensions["N"].width = 16
put_table(ws, 4, 6,
  ["Penampang","Lebar atas (mm)","Tinggi (mm)","d min puli (mm)","Massa (kg/m)","Tarikan maks T1 (N)","Pd mulai (kW)"],
  [["Z",10,6,50,0.06,80,0],["A",13,8,65,0.12,170,1.5],["B",17,11,115,0.19,320,5],
   ["C",22,14,175,0.37,650,20],["D",32,19,300,0.66,1300,60],["E",38,23,450,0.96,1800,150]])
put_table(ws, 21, 6, ["Jenis beban (<=10 jam/hari)","Faktor servis"], [list(x) for x in APPS])
put_table(ws, 4, 14, ["Panjang pitch standar (mm)"],
  [[x] for x in [630,710,800,900,1000,1120,1250,1400,1600,1800,2000,2240,2500,2800,3150,3550,4000,4500,5000,5600]])
ws["F26"] = "Tambah 0.2 bila beroperasi > 16 jam/hari."; ws["F26"].font = Font(size=9, italic=True)
dv = DataValidation(type="list", formula1="=$F$5:$F$10", allow_blank=False); ws.add_data_validation(dv); dv.add(a["sec"])
dv2 = DataValidation(type="list", formula1="=$F$22:$F$25", allow_blank=False); ws.add_data_validation(dv2); dv2.add(a["app"])

# ---- Rantai ----
CHAINS = [  # nama, standar, pitch mm, beban putus min kN, massa kg/m
 ("ISO 06B","ISO 606",9.525,9.0,0.41),("ISO 08B","ISO 606",12.7,17.8,0.70),("ANSI 40","ANSI B29.1",12.7,13.9,0.64),
 ("ISO 10B","ISO 606",15.875,22.2,0.95),("ANSI 50","ANSI B29.1",15.875,21.8,1.02),
 ("ISO 12B","ISO 606",19.05,28.9,1.25),("ANSI 60","ANSI B29.1",19.05,31.3,1.50),
 ("ISO 16B","ISO 606",25.4,60.0,2.70),("ANSI 80","ANSI B29.1",25.4,55.6,2.60),
 ("ISO 20B","ISO 606",31.75,95.0,3.60),("ANSI 100","ANSI B29.1",31.75,86.7,3.90),
 ("ISO 24B","ISO 606",38.1,160.0,6.70),("ANSI 120","ANSI B29.1",38.1,124.6,5.50),
]
ws, a = sheet("Rantai", "RANTAI ROL - pemilihan rantai, jumlah mata, jarak sumbu", [
 ("sec","Data"),
 ("in","P","Daya",5.5,"kW"),
 ("in","n1","Putaran sprocket kecil",500,"rpm"),
 ("in","z1","Jumlah gigi sprocket kecil",19,"-","Disarankan >= 17"),
 ("in","z2","Jumlah gigi sprocket besar",57,"-"),
 ("in","app","Jenis beban (dropdown)",APPS[1][0],"","Tabel faktor servis di F21"),
 ("in","chain","Rantai dipilih (dropdown)","ISO 12B","","Lihat kolom OK pada tabel katalog"),
 ("in","Cp","Jarak sumbu rencana (dalam pitch)",40,"pitch","Ideal 30 - 50 pitch"),
 ("in","SFmin","Faktor keamanan minimum",7,"-","6 - 10 tergantung kecepatan"),
 ("sec","Data rantai terpilih"),
 ("out","idx","Baris katalog","=MATCH({chain},$F$5:$F$17,0)","-"),
 ("out","p","Pitch","=INDEX($H$5:$H$17,{idx})","mm"),
 ("out","Q","Beban putus minimum","=INDEX($I$5:$I$17,{idx})","kN"),
 ("out","w","Massa rantai","=INDEX($J$5:$J$17,{idx})","kg/m"),
 ("sec","Perhitungan"),
 ("out","fc","Faktor servis","=VLOOKUP({app},$F$22:$G$25,2,FALSE)","-"),
 ("out","i","Rasio","={z2}/{z1}","-"),
 ("out","n2","Putaran sprocket besar","={n1}/{i}","rpm"),
 ("out","d1","Diameter jarak bagi sprocket kecil p/sin(180/z)","={p}/SIN(PI()/{z1})","mm"),
 ("out","d2","Diameter jarak bagi sprocket besar","={p}/SIN(PI()/{z2})","mm"),
 ("out","v","Kecepatan rantai","={z1}*{p}*{n1}/60000","m/s","Maks sekitar 15 m/s dengan pelumasan baik"),
 ("out","F","Gaya tarik F = 1000 P / v","=1000*{P}/{v}","N"),
 ("out","Fd","Gaya rencana Fd = fc F","={fc}*{F}","N"),
 ("out","SF","Faktor keamanan = Q / Fd","={Q}*1000/{Fd}","-"),
 ("out","Lw","Jumlah mata rantai teoretis","=2*{Cp}+({z1}+{z2})/2+(({z2}-{z1})/(2*PI()))^2/{Cp}","mata"),
 ("out","Lr","Jumlah mata dibulatkan (genap)","=2*ROUNDUP({Lw}/2,0)","mata","Hindari mata ganjil (butuh offset link)"),
 ("out","Cr","Jarak sumbu sebenarnya","={p}/4*(({Lr}-({z1}+{z2})/2)+SQRT(({Lr}-({z1}+{z2})/2)^2-8*(({z2}-{z1})/(2*PI()))^2))","mm"),
 ("out","wr","Sudut kontak sprocket kecil","=180-57.3*({d2}-{d1})/{Cr}","deg","Minimum 120 deg"),
 ("out","mass","Massa rantai total","={w}*{Lr}*{p}/1000","kg"),
 ("sec","Pemeriksaan"),
 ("out","rec","Rantai terkecil yang memenuhi SF (saran)",'=IFERROR(INDEX($F$5:$F$17,MATCH(1,$N$5:$N$17,0)),"tidak ada - tambah gigi/ubah rantai")',"","Terurut menurut pitch"),
 ("out","c1","Kecepatan",'=IF({v}<=15,"OK","TERLALU CEPAT")',""),
 ("out","c2","Gigi sprocket kecil",'=IF({z1}>=17,"OK","z1 < 17")',""),
 ("out","c3","Sudut kontak",'=IF({wr}>=120,"OK","KURANG dari 120 deg")',""),
 ("out","ok","Status",'=IF(AND({SF}>={SFmin},{c1}="OK",{c2}="OK",{c3}="OK"),"AMAN","PERIKSA butir di atas")',""),
], ["Data katalog = nilai umum (min. beban putus); cek katalog pabrik sebelum membeli.", "Pelumasan, jumlah gigi sprocket besar maks ~120, dan beban dinamis perlu ditinjau terpisah."])
ws.column_dimensions["F"].width = 46
for c in "GHIJKLMN": ws.column_dimensions[c].width = 13
rows = []
for k, (nm, std, pp, q, ww) in enumerate(CHAINS):
    r = 5 + k
    rows.append([nm, std, pp, q, ww,
        f"={a['z1']}*H{r}*{a['n1']}/60000",
        f"={a['fc']}*1000*{a['P']}/K{r}",
        f"=I{r}*1000/L{r}",
        f"=IF(M{r}>={a['SFmin']},1,0)"])
put_table(ws, 4, 6, ["No. rantai","Standar","Pitch (mm)","Beban putus (kN)","Massa (kg/m)",
                      "Kecepatan (m/s)","Fd (N)","SF","OK (1/0)"], rows)
put_table(ws, 21, 6, ["Jenis beban (<=10 jam/hari)","Faktor servis"], [list(x) for x in APPS])
dv = DataValidation(type="list", formula1="=$F$5:$F$17", allow_blank=False); ws.add_data_validation(dv); dv.add(a["chain"])
dv2 = DataValidation(type="list", formula1="=$F$22:$F$25", allow_blank=False); ws.add_data_validation(dv2); dv2.add(a["app"])

# ================= Pegas tarik & torsi =================
MATS = [  # nama, A (MPa.mm^m), m, G (MPa), E (MPa)
 ("A228 Kawat piano (music wire)",2211,0.145,81700,207000),
 ("A227 Hard-drawn",1783,0.190,79300,198600),
 ("A229 Oil-tempered",1855,0.187,77200,196500),
 ("A232 Chrome-vanadium",1974,0.168,77200,203400),
 ("A313 Stainless 302",1867,0.146,69000,193000),
]
def mat_table(ws):
    put_table(ws, 4, 6, ["Material kawat","A (MPa.mm^m)","m","G (MPa)","E (MPa)"], [list(x) for x in MATS])
    ws.column_dimensions["F"].width = 34
    for c in "GHIJ": ws.column_dimensions[c].width = 13
    ws["F11"] = "Sut = A / d^m (Shigley). Nilai pendekatan; cek sertifikat kawat."
    ws["F11"].font = Font(size=9, italic=True)
def mat_rows(prefix=""):
    return [
     ("in","mat","Material (dropdown)",MATS[0][0],"","Tabel material di kanan (F4)"),
     ("out","idm","Baris material","=MATCH({mat},$F$5:$F$9,0)","-"),
     ("out","Sut","Kekuatan tarik Sut = A/d^m","=INDEX($G$5:$G$9,{idm})/{d}^INDEX($H$5:$H$9,{idm})","MPa"),
     ("out","G","Modulus geser G","=INDEX($I$5:$I$9,{idm})","MPa"),
     ("out","E","Modulus elastis E","=INDEX($J$5:$J$9,{idm})","MPa"),
    ]

# ---- Pegas tarik ----
rows = [("sec","Data")]
rows += [("in","d","Diameter kawat",2,"mm"),
 ("in","D","Diameter rata-rata lilitan",16,"mm"),
 ("in","Nb","Jumlah lilitan badan",12,"-"),
 ("in","Fi","Gaya tegangan awal (initial tension)",10,"N"),
 ("in","F","Gaya kerja maksimum",60,"N"),
 ("in","r1","Radius rata-rata kait (lengkung)",8,"mm","Titik A, bending kait"),
 ("in","r2","Radius lekukan sisi kait",4,"mm","Titik B, torsi kait"),
 ("in","Lh","Panjang dalam kait (tiap sisi)",16,"mm","Mis. kait penuh ~ D"),
 ("sec","Material")]
rows += mat_rows()
rows += [
 ("sec","Badan pegas"),
 ("out","C","Indeks pegas C = D/d","={D}/{d}","-","Disarankan 4 - 12"),
 ("out","Kw","Faktor Wahl","=(4*{C}-1)/(4*{C}-4)+0.615/{C}","-"),
 ("out","Na","Lilitan aktif Na = Nb + G/E","={Nb}+{G}/{E}","-"),
 ("out","k","Kekakuan k = d^4 G /(8 D^3 Na)","={d}^4*{G}/(8*{D}^3*{Na})","N/mm"),
 ("out","Lb","Panjang badan (Nb+1) d","=({Nb}+1)*{d}","mm"),
 ("out","L0","Panjang bebas dalam kait L0 = Lb + 2 Lh","={Lb}+2*{Lh}","mm"),
 ("out","y","Defleksi y = (F - Fi)/k","=({F}-{Fi})/{k}","mm"),
 ("out","L","Panjang pada beban maks","={L0}+{y}","mm"),
 ("out","ti","Tegangan geser akibat Fi","={Kw}*8*{Fi}*{D}/(PI()*{d}^3)","MPa","Ideal ~ 70-250 MPa untuk lilitan rapat"),
 ("out","tb","Tegangan geser badan (F maks)","={Kw}*8*{F}*{D}/(PI()*{d}^3)","MPa"),
 ("sec","Kait"),
 ("out","C1","C1 = 2 r1 / d","=2*{r1}/{d}","-"),
 ("out","KA","Faktor lengkung (K)A","=(4*{C1}^2-{C1}-1)/(4*{C1}*({C1}-1))","-"),
 ("out","sA","Tegangan lentur kait titik A","={F}*({KA}*16*{D}/(PI()*{d}^3)+4/(PI()*{d}^2))","MPa"),
 ("out","C2","C2 = 2 r2 / d","=2*{r2}/{d}","-"),
 ("out","KB","Faktor (K)B","=(4*{C2}-1)/(4*{C2}-4)","-"),
 ("out","tB","Tegangan geser kait titik B","={KB}*8*{F}*{D}/(PI()*{d}^3)","MPa"),
 ("sec","Faktor keamanan (statis, Shigley)"),
 ("out","SF1","Badan: 0.45 Sut / tau","=0.45*{Sut}/{tb}","-"),
 ("out","SF2","Kait A (lentur): 0.75 Sut / sigma","=0.75*{Sut}/{sA}","-"),
 ("out","SF3","Kait B (torsi): 0.40 Sut / tau","=0.40*{Sut}/{tB}","-"),
 ("out","ok","Status",'=IF(AND({F}>{Fi},MIN({SF1},{SF2},{SF3})>=1,{C}>=4,{C}<=12),"AMAN","PERIKSA (SF<1, C di luar 4-12, atau F<=Fi)")',""),
]
ws, a = sheet("PegasTarik", "PEGAS ULIR TARIK (extension spring)", rows,
  ["Kait paling kritis sering di titik A/B; kait yang lebih besar radiusnya menurunkan tegangan.", "Belum termasuk kelelahan (Goodman/Gerber) dan frekuensi alami."])
mat_table(ws)
dv = DataValidation(type="list", formula1="=$F$5:$F$9", allow_blank=False); ws.add_data_validation(dv); dv.add(a["mat"])

# ---- Pegas torsi ----
rows = [("sec","Data")]
rows += [("in","d","Diameter kawat",2,"mm"),
 ("in","D","Diameter rata-rata lilitan",18,"mm"),
 ("in","Nb","Jumlah lilitan badan",6,"-"),
 ("in","l1","Panjang lengan 1",30,"mm"),
 ("in","l2","Panjang lengan 2",30,"mm"),
 ("in","F","Gaya pada ujung lengan",20,"N"),
 ("in","r","Jarak gaya dari sumbu pegas",40,"mm"),
 ("in","fy","Rasio Sy/Sut",0.78,"-","0.78 piano/hard-drawn; 0.87 oil-tempered (stress relieved)"),
 ("sec","Material")]
rows += mat_rows()
rows += [
 ("sec","Hasil"),
 ("out","M","Momen M = F r","={F}*{r}","N.mm"),
 ("out","C","Indeks pegas C = D/d","={D}/{d}","-","Disarankan 4 - 14"),
 ("out","Ki","Faktor tegangan dalam Ki","=(4*{C}^2-{C}-1)/(4*{C}*({C}-1))","-"),
 ("out","Na","Lilitan aktif Na = Nb + (l1+l2)/(3 pi D)","={Nb}+({l1}+{l2})/(3*PI()*{D})","-"),
 ("out","kr","Kekakuan k' = d^4 E /(10.8 D Na)","={d}^4*{E}/(10.8*{D}*{Na})","N.mm/putaran","Faktor 10.8 sudah memasukkan gesekan"),
 ("out","th","Defleksi sudut","={M}/{kr}","putaran"),
 ("out","thd","Defleksi sudut","=360*{th}","deg"),
 ("out","s","Tegangan lentur sigma = Ki 32 M /(pi d^3)","={Ki}*32*{M}/(PI()*{d}^3)","MPa"),
 ("out","Sy","Kekuatan luluh Sy = fy Sut","={fy}*{Sut}","MPa"),
 ("out","SF","Faktor keamanan","={Sy}/{s}","-"),
 ("out","Dp","Diameter rata-rata setelah dibebani D' = D Nb/(Nb+theta)","={D}*{Nb}/({Nb}+{th})","mm","Beban yang menutup lilitan"),
 ("out","dm","Diameter mandrel maksimum 0.9(D' - d)","=0.9*({Dp}-{d})","mm"),
 ("out","Lb","Panjang badan d (Nb + 1 + theta)","={d}*({Nb}+1+{th})","mm"),
 ("out","ok","Status",'=IF(AND({SF}>=1,{C}>=4,{C}<=14),"AMAN","PERIKSA (SF<1 atau C di luar 4-14)")',""),
]
ws, a = sheet("PegasTorsi", "PEGAS ULIR TORSI (torsion spring)", rows,
  ["Beban harus menutup (memperkecil) lilitan; arah membuka menurunkan umur. Beri mandrel penuntun.", "Belum termasuk kelelahan dan tegangan sisa; tegangan pada lengan/tikungan perlu dicek terpisah."])
mat_table(ws)
dv = DataValidation(type="list", formula1="=$F$5:$F$9", allow_blank=False); ws.add_data_validation(dv); dv.add(a["mat"])

# ================= Las & Balok =================
ELEK = [("E6010 / E6013 (E60xx)",427,345),("E7018 (E70xx)",482,393),("E8018 (E80xx)",551,462),("E9018 (E90xx)",620,531)]
ws, a = sheet("Las", "LAS SUDUT (fillet) - dua las paralel, beban eksentris (bending)", [
 ("sec","Data"),
 ("in","F","Beban geser F",12000,"N"),
 ("in","e","Eksentrisitas beban (tegak lurus bidang las)",100,"mm","e = 0 -> geser murni"),
 ("in","d","Panjang tiap las",120,"mm","Dua las sejajar, panjang d"),
 ("in","h","Kaki las (leg)",6,"mm"),
 ("in","tp","Tebal pelat tertipis",12,"mm","Untuk cek kaki minimum"),
 ("in","el","Elektroda (dropdown)",ELEK[1][0],"","Tabel di kanan (F4)"),
 ("in","SF","Faktor keamanan",1.0,"-","Tegangan izin sudah 0.30 Sut (AISC/Shigley)"),
 ("sec","Hasil"),
 ("out","ie","Baris elektroda","=MATCH({el},$F$5:$F$8,0)","-"),
 ("out","Sut","Kekuatan tarik elektroda","=INDEX($G$5:$G$8,{ie})","MPa"),
 ("out","ta","Tegangan geser izin 0.30 Sut / SF","=0.3*{Sut}/{SF}","MPa"),
 ("out","t","Tebal throat t = 0.707 h","=0.707*{h}","mm"),
 ("out","A","Luas throat A = 2 t d","=2*{t}*{d}","mm2"),
 ("out","Iu","Momen inersia las (per t) Iu = d^3/6","={d}^3/6","mm3"),
 ("out","I","Momen inersia throat I = t Iu","={t}*{Iu}","mm4"),
 ("out","M","Momen M = F e","={F}*{e}","N.mm"),
 ("out","t1","Tegangan geser primer F/A","={F}/{A}","MPa"),
 ("out","t2","Tegangan akibat momen M (d/2)/I","={M}*({d}/2)/{I}","MPa"),
 ("out","tr","Tegangan resultan sqrt(t1^2+t2^2)","=SQRT({t1}^2+{t2}^2)","MPa"),
 ("out","n","Rasio cadangan = tegangan izin / resultan","={ta}/{tr}","-"),
 ("out","hreq","Kaki las minimum yang diperlukan","={h}*{tr}/{ta}","mm"),
 ("out","hmin","Kaki minimum AWS menurut tebal pelat","=IF({tp}<=6,3,IF({tp}<=12,5,IF({tp}<=19,6,8)))","mm"),
 ("out","ok","Status",'=IF(AND({tr}<={ta},{h}>={hmin}),"AMAN","TIDAK AMAN - perbesar kaki/panjang las atau kurangi e")',""),
], ["Model: dua las vertikal sejajar pada bracket, beban tegak lurus bidang (Shigley Tabel 9-2, bending).", "Belum termasuk kelelahan las dan tegangan di logam induk (HAZ). Tabel elektroda = nilai umum."])
ws.column_dimensions["F"].width = 28
for c in "GHI": ws.column_dimensions[c].width = 14
put_table(ws, 4, 6, ["Elektroda","Sut (MPa)","Sy (MPa)"], [list(x) for x in ELEK])
dv = DataValidation(type="list", formula1="=$F$5:$F$8", allow_blank=False); ws.add_data_validation(dv); dv.add(a["el"])

LOADS = ["Tumpuan sederhana - beban titik di tengah (P, N)","Tumpuan sederhana - beban terbagi rata (w, N/mm)",
         "Kantilever - beban titik di ujung (P, N)","Kantilever - beban terbagi rata (w, N/mm)"]
SECS = ["Persegi panjang (b, h)","Lingkaran (d)","Pipa (Do, Di)","Profil/input langsung (I, c, A)"]
ws, a = sheet("Balok", "BALOK - lentur, geser, defleksi", [
 ("sec","Data"),
 ("in","ld","Kasus beban (dropdown)",LOADS[0],"","Tabel di kanan (F4)"),
 ("in","L","Panjang bentang",1000,"mm"),
 ("in","W","Beban (P dalam N atau w dalam N/mm)",5000,"N atau N/mm","Sesuai kasus beban"),
 ("in","sc","Penampang (dropdown)",SECS[0],"","Tabel di kanan (F10)"),
 ("in","b","b (persegi)",40,"mm","Isi hanya yang dipakai"),
 ("in","h","h (persegi)",60,"mm"),
 ("in","dd","d (lingkaran)",0,"mm"),
 ("in","Do","Do (pipa)",0,"mm"),
 ("in","Di","Di (pipa)",0,"mm"),
 ("in","Iin","I (input langsung)",0,"mm4","Mis. dari tabel profil IWF"),
 ("in","cin","c jarak serat terluar (input langsung)",0,"mm"),
 ("in","Ain","A luas penampang (input langsung)",0,"mm2"),
 ("in","E","Modulus elastis",207000,"MPa","Baja 207000; aluminium 69000"),
 ("in","Sy","Tegangan luluh",250,"MPa"),
 ("in","SF","Faktor keamanan",2,"-"),
 ("in","lim","Batas defleksi L/...",360,"-","L/360 umum; L/250 lebih longgar"),
 ("sec","Penampang"),
 ("out","il","Indeks kasus beban","=MATCH({ld},$F$5:$F$8,0)","-"),
 ("out","is","Indeks penampang","=MATCH({sc},$F$11:$F$14,0)","-"),
 ("out","I","Momen inersia I","=CHOOSE({is},{b}*{h}^3/12,PI()*{dd}^4/64,PI()*({Do}^4-{Di}^4)/64,{Iin})","mm4"),
 ("out","c","Jarak serat terluar c","=CHOOSE({is},{h}/2,{dd}/2,{Do}/2,{cin})","mm"),
 ("out","A","Luas penampang","=CHOOSE({is},{b}*{h},PI()*{dd}^2/4,PI()*({Do}^2-{Di}^2)/4,{Ain})","mm2"),
 ("out","Z","Modulus penampang Z = I/c","={I}/{c}","mm3"),
 ("sec","Gaya dalam"),
 ("out","Mx","Momen lentur maksimum","=CHOOSE({il},{W}*{L}/4,{W}*{L}^2/8,{W}*{L},{W}*{L}^2/2)","N.mm"),
 ("out","Mn","Momen lentur maksimum","={Mx}/1000","N.m"),
 ("out","V","Gaya geser maksimum","=CHOOSE({il},{W}/2,{W}*{L}/2,{W},{W}*{L})","N"),
 ("sec","Tegangan & defleksi"),
 ("out","sg","Tegangan lentur = M / Z","={Mx}/{Z}","MPa"),
 ("out","tg","Tegangan geser maks (perkiraan)","=CHOOSE({is},1.5,4/3,2,1)*{V}/{A}","MPa","Faktor: 1.5 persegi, 4/3 lingkaran, 2 pipa, 1 input langsung"),
 ("out","SFa","Faktor keamanan lentur = Sy / sigma","={Sy}/{sg}","-"),
 ("out","dl","Defleksi maksimum","=CHOOSE({il},{W}*{L}^3/(48*{E}*{I}),5*{W}*{L}^4/(384*{E}*{I}),{W}*{L}^3/(3*{E}*{I}),{W}*{L}^4/(8*{E}*{I}))","mm"),
 ("out","dlim","Defleksi izin L/lim","={L}/{lim}","mm"),
 ("out","ok","Status",'=IF(AND({SFa}>={SF},{dl}<={dlim}),"AMAN","TIDAK AMAN - perbesar penampang atau pendek bentang")',""),
], ["Balok prismatik, bahan elastis linear, berat sendiri diabaikan. Tekuk lateral dan geser lokal tidak dicek.", "Kombinasikan sheet Poros jika balok berupa poros berputar."])
ws.column_dimensions["F"].width = 52
put_table(ws, 4, 6, ["Kasus beban"], [[x] for x in LOADS], editable=False)
put_table(ws, 10, 6, ["Penampang"], [[x] for x in SECS], editable=False)
dv = DataValidation(type="list", formula1="=$F$5:$F$8", allow_blank=False); ws.add_data_validation(dv); dv.add(a["ld"])
dv2 = DataValidation(type="list", formula1="=$F$11:$F$14", allow_blank=False); ws.add_data_validation(dv2); dv2.add(a["sc"])

# ================= Roda gigi miring & kerucut =================
sheet("GigiMiring", "RODA GIGI MIRING (helical) - kekuatan lentur (Lewis pada gigi ekuivalen)", [
 ("sec","Data"),
 ("in","P","Daya",7.5,"kW"),
 ("in","n1","Putaran pinion",1450,"rpm"),
 ("in","z1","Jumlah gigi pinion",20,"-"),
 ("in","z2","Jumlah gigi roda gigi besar",60,"-"),
 ("in","mn","Modul normal",5,"mm"),
 ("in","be","Sudut helix beta",15,"deg","Umum 8 - 20 deg"),
 ("in","an","Sudut tekan normal",20,"deg"),
 ("in","b","Lebar gigi",65,"mm"),
 ("in","sa","Tegangan lentur izin bahan",200,"MPa"),
 ("in","Ka","Faktor beban lebih/aplikasi",1.25,"-"),
 ("sec","Geometri"),
 ("out","i","Rasio transmisi","={z2}/{z1}","-"),
 ("out","n2","Putaran roda besar","={n1}/{i}","rpm"),
 ("out","mt","Modul transversal mt = mn / cos beta","={mn}/COS(RADIANS({be}))","mm"),
 ("out","d1","Diameter jarak bagi pinion","={mt}*{z1}","mm"),
 ("out","d2","Diameter jarak bagi roda besar","={mt}*{z2}","mm"),
 ("out","a","Jarak sumbu poros","=({d1}+{d2})/2","mm"),
 ("out","eb","Rasio kontak aksial b sin(beta)/(pi mn)","={b}*SIN(RADIANS({be}))/(PI()*{mn})","-","Disarankan >= 1"),
 ("sec","Gaya"),
 ("out","v","Kecepatan keliling","=PI()*{d1}*{n1}/60000","m/s"),
 ("out","Ft","Gaya tangensial Ft = 1000 P / v","=1000*{P}/{v}","N"),
 ("out","Fa","Gaya aksial Fa = Ft tan beta","={Ft}*TAN(RADIANS({be}))","N","Bantalan harus menahan beban aksial"),
 ("out","Fr","Gaya radial Fr = Ft tan(an)/cos beta","={Ft}*TAN(RADIANS({an}))/COS(RADIANS({be}))","N"),
 ("sec","Tegangan lentur"),
 ("out","Kv","Faktor kecepatan Barth 3.05/(3.05+v)","=3.05/(3.05+{v})","-"),
 ("out","zv1","Jumlah gigi ekuivalen pinion z/cos^3 beta","={z1}/COS(RADIANS({be}))^3","-"),
 ("out","zv2","Jumlah gigi ekuivalen roda besar","={z2}/COS(RADIANS({be}))^3","-"),
 ("out","Y1","Faktor bentuk Lewis pinion","=0.154-0.912/{zv1}","-"),
 ("out","Y2","Faktor bentuk Lewis roda besar","=0.154-0.912/{zv2}","-"),
 ("out","s1","Tegangan lentur pinion = Ka Ft/(cos beta Kv b mn Y)","={Ka}*{Ft}/(COS(RADIANS({be}))*{Kv}*{b}*{mn}*{Y1})","MPa"),
 ("out","s2","Tegangan lentur roda besar","={Ka}*{Ft}/(COS(RADIANS({be}))*{Kv}*{b}*{mn}*{Y2})","MPa"),
 ("out","SF1","Faktor keamanan pinion","={sa}/{s1}","-"),
 ("out","SF2","Faktor keamanan roda besar","={sa}/{s2}","-"),
 ("out","ok","Status",'=IF(AND(MIN({SF1},{SF2})>=1,{eb}>=1),"AMAN","PERIKSA (SF<1 atau rasio kontak aksial < 1)")',""),
], ["Pembagi cos(beta) membuat hasil konservatif (tanpa manfaat rasio kontak). Pitting (tegangan kontak) tidak dicek.", "Pasangan harus berlawanan arah helix (kiri-kanan) pada sumbu sejajar."])

sheet("GigiKerucut", "RODA GIGI KERUCUT LURUS (bevel) - geometri, gaya, tegangan lentur", [
 ("sec","Data"),
 ("in","P","Daya",5.5,"kW"),
 ("in","n1","Putaran pinion",1000,"rpm"),
 ("in","z1","Jumlah gigi pinion",20,"-"),
 ("in","z2","Jumlah gigi roda gigi besar",40,"-"),
 ("in","m","Modul pada ujung besar",6,"mm"),
 ("in","Sg","Sudut antar poros",90,"deg"),
 ("in","an","Sudut tekan",20,"deg"),
 ("in","b","Lebar gigi",36,"mm","Maks. A0/3 atau 10 m"),
 ("in","sa","Tegangan lentur izin bahan",200,"MPa"),
 ("in","Ka","Faktor beban lebih/aplikasi",1.25,"-"),
 ("sec","Geometri"),
 ("out","i","Rasio transmisi","={z2}/{z1}","-"),
 ("out","n2","Putaran roda besar","={n1}/{i}","rpm"),
 ("out","d1","Diameter jarak bagi pinion (ujung besar)","={m}*{z1}","mm"),
 ("out","d2","Diameter jarak bagi roda besar","={m}*{z2}","mm"),
 ("out","dl1","Sudut kerucut pinion delta1","=DEGREES(ATAN(SIN(RADIANS({Sg}))/({z2}/{z1}+COS(RADIANS({Sg})))))","deg"),
 ("out","dl2","Sudut kerucut roda besar delta2","={Sg}-{dl1}","deg"),
 ("out","A0","Jarak kerucut A0 = d1/(2 sin delta1)","={d1}/(2*SIN(RADIANS({dl1})))","mm"),
 ("out","bmax","Lebar maksimum min(A0/3 ; 10 m)","=MIN({A0}/3,10*{m})","mm"),
 ("out","dm1","Diameter rata-rata pinion d1 - b sin delta1","={d1}-{b}*SIN(RADIANS({dl1}))","mm"),
 ("out","mm","Modul rata-rata m (A0 - b/2)/A0","={m}*({A0}-{b}/2)/{A0}","mm"),
 ("sec","Gaya (pada diameter rata-rata)"),
 ("out","v","Kecepatan keliling rata-rata","=PI()*{dm1}*{n1}/60000","m/s"),
 ("out","Ft","Gaya tangensial Ft = 1000 P / v","=1000*{P}/{v}","N"),
 ("out","Fr","Gaya radial pinion Ft tan(a) cos delta1","={Ft}*TAN(RADIANS({an}))*COS(RADIANS({dl1}))","N"),
 ("out","Fa","Gaya aksial pinion Ft tan(a) sin delta1","={Ft}*TAN(RADIANS({an}))*SIN(RADIANS({dl1}))","N","Fr pinion = Fa roda besar, dan sebaliknya"),
 ("sec","Tegangan lentur"),
 ("out","Kv","Faktor kecepatan Barth 3.05/(3.05+v)","=3.05/(3.05+{v})","-"),
 ("out","zv1","Jumlah gigi ekuivalen pinion z/cos delta","={z1}/COS(RADIANS({dl1}))","-"),
 ("out","zv2","Jumlah gigi ekuivalen roda besar","={z2}/COS(RADIANS({dl2}))","-"),
 ("out","Y1","Faktor bentuk Lewis pinion","=0.154-0.912/{zv1}","-"),
 ("out","Y2","Faktor bentuk Lewis roda besar","=0.154-0.912/{zv2}","-"),
 ("out","s1","Tegangan lentur pinion = Ka Ft/(Kv b m_rata Y)","={Ka}*{Ft}/({Kv}*{b}*{mm}*{Y1})","MPa"),
 ("out","s2","Tegangan lentur roda besar","={Ka}*{Ft}/({Kv}*{b}*{mm}*{Y2})","MPa"),
 ("out","SF1","Faktor keamanan pinion","={sa}/{s1}","-"),
 ("out","SF2","Faktor keamanan roda besar","={sa}/{s2}","-"),
 ("out","ok","Status",'=IF(AND(MIN({SF1},{SF2})>=1,{b}<={bmax}),"AMAN","PERIKSA (SF<1 atau lebar melebihi batas)")',""),
], ["Hanya gigi kerucut lurus; gigi spiral/zerol dan pitting tidak dicek. Pasang bantalan dekat pinion (overhung) dengan hati-hati.", "Rumus Lewis dengan modul rata-rata; jumlah gigi ekuivalen dari kerucut belakang (Tredgold)."])

# ================= Roda gigi cacing =================
sheet("GigiCacing", "RODA GIGI CACING (worm) - geometri, efisiensi, gaya, kekuatan, panas", [
 ("sec","Data"),
 ("in","P","Daya masuk pada cacing",2.2,"kW"),
 ("in","n1","Putaran cacing",1450,"rpm"),
 ("in","z1","Jumlah ulir cacing (start)",2,"-"),
 ("in","z2","Jumlah gigi roda cacing",40,"-","Disarankan >= 27"),
 ("in","m","Modul aksial",5,"mm"),
 ("in","d1","Diameter jarak bagi cacing",50,"mm","q = d1/m disarankan 7 - 17"),
 ("in","an","Sudut tekan normal",20,"deg"),
 ("in","mu","Koefisien gesek (kerja)",0.04,"-","0.02-0.06 tergantung kecepatan luncur & pelumasan"),
 ("in","mus","Koefisien gesek statis",0.15,"-","Untuk cek swakunci"),
 ("in","b","Lebar roda cacing",40,"mm"),
 ("in","y","Faktor bentuk Lewis y",0.125,"-","14.5 deg: 0.100; 20: 0.125; 25: 0.150; 30: 0.175"),
 ("in","sa","Tegangan lentur izin perunggu",70,"MPa","Perunggu fosfor/cor ~ 50 - 100 MPa"),
 ("in","Kw","Faktor beban aus Kw",0.8,"MPa","Perkiraan ~0.6 - 1.0 MPa perunggu cor; cek katalog"),
 ("in","Ka","Faktor beban lebih/aplikasi",1.25,"-"),
 ("in","hc","Koef. perpindahan panas rumah",20,"W/m2K","~10-15 alami; ~20-25 dengan kipas"),
 ("in","Tmax","Suhu oli maksimum",80,"C"),
 ("in","Tamb","Suhu lingkungan",30,"C"),
 ("in","Ain","Luas rumah (0 = pakai perkiraan)",0,"m2"),
 ("sec","Geometri"),
 ("out","q","Faktor diameter q = d1/m","={d1}/{m}","-"),
 ("out","i","Rasio transmisi z2/z1","={z2}/{z1}","-"),
 ("out","n2","Putaran roda cacing","={n1}/{i}","rpm"),
 ("out","d2","Diameter jarak bagi roda cacing","={m}*{z2}","mm"),
 ("out","a","Jarak sumbu poros","=({d1}+{d2})/2","mm"),
 ("out","lam","Sudut lead lambda = atan(z1/q)","=DEGREES(ATAN({z1}/{q}))","deg","Biasanya < 25-30 deg"),
 ("out","Vs","Kecepatan luncur Vs","=PI()*{d1}*{n1}/(60000*COS(RADIANS({lam})))","m/s"),
 ("out","v2","Kecepatan keliling roda cacing","=PI()*{d2}*{n2}/60000","m/s"),
 ("sec","Efisiensi & torsi"),
 ("out","eta","Efisiensi (cos an - mu tan lam)/(cos an + mu/tan lam)","=(COS(RADIANS({an}))-{mu}*TAN(RADIANS({lam})))/(COS(RADIANS({an}))+{mu}/TAN(RADIANS({lam})))","-"),
 ("out","T2","Torsi keluar roda cacing","=9549*{P}*{eta}/{n2}","N.m"),
 ("out","sl","Swakunci (pada gesek statis)",'=IF(TAN(RADIANS({lam}))<={mus},"Cenderung swakunci - jangan diandalkan","Tidak swakunci")',""),
 ("sec","Gaya"),
 ("out","Wt2","Tangensial roda cacing = aksial cacing","=2000*{T2}/{d2}","N"),
 ("out","W","Gaya normal total W","={Wt2}/(COS(RADIANS({an}))*COS(RADIANS({lam}))-{mu}*SIN(RADIANS({lam})))","N"),
 ("out","Wt1","Tangensial cacing = aksial roda cacing","={W}*(COS(RADIANS({an}))*SIN(RADIANS({lam}))+{mu}*COS(RADIANS({lam})))","N"),
 ("out","Wr","Gaya radial","={W}*SIN(RADIANS({an}))","N"),
 ("out","T1","Torsi masuk pada cacing (cek)","={Wt1}*{d1}/2000","N.m"),
 ("sec","Kekuatan roda cacing (perunggu)"),
 ("out","pn","Pitch normal pn = pi m cos lam","=PI()*{m}*COS(RADIANS({lam}))","mm"),
 ("out","Kv","Faktor kecepatan 6.1/(6.1+v2)","=6.1/(6.1+{v2})","-"),
 ("out","sg","Tegangan lentur Ka Wt2/(Kv pn b y)","={Ka}*{Wt2}/({Kv}*{pn}*{b}*{y})","MPa"),
 ("out","SF1","Faktor keamanan lentur","={sa}/{sg}","-"),
 ("out","Fe","Lebar efektif min(b ; 0.67 d1)","=MIN({b},0.67*{d1})","mm"),
 ("out","Wal","Beban aus izin Kw d2 Fe","={Kw}*{d2}*{Fe}","N"),
 ("out","SF2","Faktor keamanan aus","={Wal}/({Ka}*{Wt2})","-"),
 ("sec","Keseimbangan panas"),
 ("out","Pl","Daya hilang P(1 - eta)","={P}*(1-{eta})","kW"),
 ("out","Ae","Perkiraan luas rumah 0.02787 (a/25.4)^1.7","=0.02787*({a}/25.4)^1.7","m2","Dari rumus Shigley"),
 ("out","Au","Luas rumah dipakai","=IF({Ain}>0,{Ain},{Ae})","m2"),
 ("out","Pc","Kapasitas pendinginan hc A dT /1000","={hc}*{Au}*({Tmax}-{Tamb})/1000","kW"),
 ("out","SF3","Rasio pendinginan / panas","={Pc}/{Pl}","-"),
 ("sec","Pemeriksaan"),
 ("out","c1","Kecepatan luncur",'=IF({Vs}<=15,"OK","Tinggi - perlu pelumasan khusus")',""),
 ("out","ok","Status",'=IF(AND({SF1}>=1,{SF2}>=1,{SF3}>=1,{z2}>=27),"AMAN","PERIKSA (kekuatan, aus, panas, atau z2 < 27)")',""),
], ["Cacing disarankan baja keras digerinda; roda cacing perunggu. Tipe silindris (Archimedes/ZA).", "Efisiensi turun bila gesek tinggi. Perhitungan awal; ikuti AGMA 6034 / ISO 14521 / DIN 3996 untuk final."])

# ================= Bantalan luncur & kopling =================
BMAT = [("Babbitt (white metal)",6,20,12),("Perunggu (bronze)",15,10,15),("Besi cor",3.5,2.5,3),("Nilon / polimer",3,3,3)]
ws, a = sheet("BantalanLuncur", "BANTALAN LUNCUR (journal) - tekanan, PV, Sommerfeld, gesek Petroff", [
 ("sec","Data"),
 ("in","W","Beban radial",5000,"N"),
 ("in","d","Diameter poros (journal)",50,"mm"),
 ("in","L","Panjang bantalan",50,"mm","L/d disarankan 0.5 - 1.5"),
 ("in","n","Putaran",1500,"rpm"),
 ("in","eta","Viskositas dinamik pelumas",25,"mPa.s","SAE 20 ~ 30 pada 60 C; SAE 30 ~ 60"),
 ("in","c","Celah radial",0.05,"mm","c/r umum ~ 0.001 - 0.002"),
 ("in","mat","Bahan bantalan (dropdown)",BMAT[1][0],"","Tabel batas di kanan (F4)"),
 ("sec","Batas bahan"),
 ("out","im","Baris bahan","=MATCH({mat},$F$5:$F$8,0)","-"),
 ("out","pa","Tekanan izin","=INDEX($G$5:$G$8,{im})","MPa"),
 ("out","Va","Kecepatan izin","=INDEX($H$5:$H$8,{im})","m/s"),
 ("out","PVa","PV izin","=INDEX($I$5:$I$8,{im})","MPa.m/s"),
 ("sec","Hasil"),
 ("out","p","Tekanan proyeksi p = W/(L d)","={W}/({L}*{d})","MPa"),
 ("out","V","Kecepatan permukaan","=PI()*{d}*{n}/60000","m/s"),
 ("out","PV","Hasil PV","={p}*{V}","MPa.m/s"),
 ("out","ld","Rasio L/d","={L}/{d}","-"),
 ("out","rc","Rasio r/c","=({d}/2)/{c}","-"),
 ("out","N","Putaran N","={n}/60","rev/s"),
 ("out","S","Bilangan Sommerfeld S = (r/c)^2 eta N / P","=({rc})^2*({eta}/1000)*{N}/({p}*1000000)","-","S kecil -> film tipis; S besar -> film tebal"),
 ("out","f","Koefisien gesek Petroff = 2 pi^2 (eta N/P)(r/c)","=2*PI()^2*(({eta}/1000)*{N}/({p}*1000000))*{rc}","-"),
 ("out","Tf","Torsi gesek T = f W r","={f}*{W}*({d}/2)/1000","N.m"),
 ("out","Pl","Daya gesek","={Tf}*2*PI()*{N}","W"),
 ("sec","Pemeriksaan"),
 ("out","c1","Tekanan",'=IF({p}<={pa},"OK","TERLALU TINGGI")',""),
 ("out","c2","Kecepatan",'=IF({V}<={Va},"OK","TERLALU CEPAT")',""),
 ("out","c3","PV",'=IF({PV}<={PVa},"OK","PV TERLAMPAUI")',""),
 ("out","ok","Status",'=IF(AND({c1}="OK",{c2}="OK",{c3}="OK"),"AMAN","PERIKSA butir di atas")',""),
], ["Petroff = estimasi gesek tanpa beban miring (e ~ 0). Tebal film minimum (Raimondi-Boyd) belum dihitung; cek dengan diagram/tabel.", "Batas bahan di kanan bersifat perkiraan; ganti dengan data pabrik pembuat bantalan."])
ws.column_dimensions["F"].width = 28
for c in "GHI": ws.column_dimensions[c].width = 14
put_table(ws, 4, 6, ["Bahan","p izin (MPa)","V izin (m/s)","PV izin (MPa.m/s)"], [list(x) for x in BMAT])
dv = DataValidation(type="list", formula1="=$F$5:$F$8", allow_blank=False); ws.add_data_validation(dv); dv.add(a["mat"])

sheet("Kopling", "KOPLING - flens kaku dan kopling gesek (clutch plat)", [
 ("sec","Beban"),
 ("in","P","Daya",11,"kW"),
 ("in","n","Putaran",1450,"rpm"),
 ("in","fc","Faktor servis",1.5,"-","1.0 halus; 1.5 sedang; 2.0 kejut"),
 ("out","T","Torsi T = 9549 P / n","=9549*{P}/{n}","N.m"),
 ("out","Td","Torsi rencana Td = fc T","={fc}*{T}","N.m"),
 ("sec","Kopling flens - data"),
 ("in","nb","Jumlah baut",6,"-"),
 ("in","Db","Diameter lingkaran baut",120,"mm"),
 ("in","db","Diameter baut",10,"mm","Baut pas (shear pada badan baut)"),
 ("in","tf","Tebal flens",12,"mm"),
 ("in","dh","Diameter naf (hub)",60,"mm"),
 ("in","Sy","Kekuatan luluh baut/flens",350,"MPa"),
 ("in","SF","Faktor keamanan",3,"-"),
 ("sec","Kopling flens - hasil"),
 ("out","Fb","Gaya geser per baut 2 Td /(Db nb)","=2*{Td}*1000/({Db}*{nb})","N"),
 ("out","tb","Tegangan geser baut 4 Fb /(pi db^2)","=4*{Fb}/(PI()*{db}^2)","MPa"),
 ("out","sbrg","Tegangan tumpu baut Fb /(db tf)","={Fb}/({db}*{tf})","MPa"),
 ("out","tfl","Tegangan geser flens pada naf 2 Td /(pi dh^2 tf)","=2*{Td}*1000/(PI()*{dh}^2*{tf})","MPa"),
 ("out","ta","Geser izin 0.577 Sy / SF","=0.577*{Sy}/{SF}","MPa"),
 ("out","sa","Tumpu izin Sy / SF","={Sy}/{SF}","MPa"),
 ("out","okf","Status flens",'=IF(AND({tb}<={ta},{tfl}<={ta},{sbrg}<={sa}),"AMAN","TIDAK AMAN - tambah baut/diameter")',""),
 ("sec","Kopling gesek (clutch plat) - data"),
 ("in","ro","Radius luar bidang gesek",100,"mm"),
 ("in","ri","Radius dalam bidang gesek",60,"mm"),
 ("in","ns","Jumlah bidang gesek",2,"-","Pelat tunggal 2 sisi = 2"),
 ("in","mu","Koefisien gesek",0.3,"-","Kering ~0.25 - 0.4; basah ~0.05 - 0.1"),
 ("in","Fa","Gaya tekan aksial",2500,"N"),
 ("in","pa","Tekanan izin lapisan gesek",0.5,"MPa","Kering 0.2 - 0.7"),
 ("in","I","Inersia beban yang dipercepat",0.5,"kg.m2"),
 ("in","TL","Torsi beban",50,"N.m"),
 ("sec","Kopling gesek - hasil"),
 ("out","rm","Radius rata-rata (ro+ri)/2","=({ro}+{ri})/2","mm"),
 ("out","Tc","Torsi kopling (aus seragam) ns mu Fa rm","={ns}*{mu}*{Fa}*{rm}/1000","N.m"),
 ("out","Tcp","Torsi (tekanan seragam, batas atas)","={ns}*{mu}*{Fa}*(2/3)*({ro}^3-{ri}^3)/({ro}^2-{ri}^2)/1000","N.m"),
 ("out","pm","Tekanan maks Fa /(2 pi ri (ro-ri))","={Fa}/(2*PI()*{ri}*({ro}-{ri}))","MPa"),
 ("out","w","Kecepatan sudut awal","=2*PI()*{n}/60","rad/s"),
 ("out","te","Waktu pengikatan I w /(Tc - TL)","=IF({Tc}>{TL},{I}*{w}/({Tc}-{TL}),\"-\")","s"),
 ("out","Eh","Energi panas per pengikatan 0.5 Tc w te","=IF({Tc}>{TL},0.5*{Tc}*{w}*{te},\"-\")","J"),
 ("out","okc","Status kopling gesek",'=IF(AND({Tc}>={Td},{pm}<={pa},{Tc}>{TL}),"AMAN","TIDAK AMAN - torsi kurang / tekanan tinggi")',""),
], ["Flens kaku tidak meredam ketidaklurusan; pakai kopling fleksibel bila poros tidak sebaris.", "Panas per pengikatan dan frekuensi ikatan menentukan umur lapisan gesek; cek dengan data pabrik."])

# ================= Pegas cakram & rem =================
sheet("PegasCakram", "PEGAS CAKRAM (Belleville) - gaya, tegangan, susunan seri/paralel", [
 ("sec","Data satu cakram"),
 ("in","Do","Diameter luar",50,"mm"),
 ("in","Di","Diameter dalam",25.4,"mm"),
 ("in","t","Tebal",2,"mm"),
 ("in","h","Tinggi kerucut bebas h0",1.1,"mm","Tinggi total bebas = h0 + t"),
 ("in","dl","Defleksi kerja",0.6,"mm","Umumnya <= 0.75 h0 .. h0"),
 ("in","E","Modulus elastis",206000,"MPa"),
 ("in","nu","Rasio Poisson",0.3,"-"),
 ("in","Sy","Tegangan luluh yang diizinkan",1400,"MPa","Baja pegas, terbatas oleh batas elastis"),
 ("in","np","Jumlah cakram paralel",1,"-","Menambah gaya"),
 ("in","ns","Jumlah tumpukan seri",1,"-","Menambah defleksi"),
 ("sec","Hasil"),
 ("out","al","Rasio diameter Do/Di","={Do}/{Di}","-"),
 ("out","K1","Konstanta K1","=(1/PI())*(({al}-1)/{al})^2/(({al}+1)/({al}-1)-2/LN({al}))","-"),
 ("out","C1","Konstanta C1","=(6/(PI()*LN({al})))*(({al}-1)/LN({al})-1)","-"),
 ("out","C2","Konstanta C2","=(6/(PI()*LN({al})))*(({al}-1)/2)","-"),
 ("out","fac","Faktor 4 E dl /((1-nu^2) K1 Do^2)","=4*{E}*{dl}/((1-{nu}^2)*{K1}*{Do}^2)","MPa/mm2"),
 ("out","F1","Gaya satu cakram","={fac}*(({h}-{dl}/2)*({h}-{dl})*{t}+{t}^3)","N"),
 ("out","sg","Tegangan maks (pinggir dalam) fac [C1(h-dl/2)+C2 t]","={fac}*({C1}*({h}-{dl}/2)+{C2}*{t})","MPa"),
 ("out","SF","Faktor keamanan Sy / sigma","={Sy}/{sg}","-"),
 ("out","Fflat","Gaya saat rata (dl = h0)","=4*{E}*{h}/((1-{nu}^2)*{K1}*{Do}^2)*{t}^3","N"),
 ("out","ht","Rasio h0 / t","={h}/{t}","-","~0.4 hampir linear; > 1.4 ada daerah negatif"),
 ("out","Ft","Gaya total susunan","={F1}*{np}","N"),
 ("out","dT","Defleksi total susunan","={dl}*{ns}","mm"),
 ("out","H0","Tinggi bebas susunan ns (h0 + np t)","={ns}*({h}+{np}*{t})","mm"),
 ("out","ok","Status",'=IF(AND({SF}>=1,{dl}<={h}),"AMAN","PERIKSA (tegangan terlalu tinggi atau defleksi > h0)")',""),
], ["Metode Almen-Laszlo (Shigley). Tanpa gesekan; kurva gaya-defleksi tidak linear.", "Beban dinamis perlu dicek fatigue (DIN 2093/2092) dan prategang (shot-peening, setting)."])

sheet("Rem", "REM - kebutuhan torsi, rem blok, rem cakram, panas", [
 ("sec","Kebutuhan rem"),
 ("in","I","Inersia total (massa berputar)",2,"kg.m2"),
 ("in","n","Putaran awal",1450,"rpm"),
 ("in","ts","Waktu berhenti yang diminta",3,"s"),
 ("in","TL","Torsi beban yang membantu pengereman",0,"N.m","Isi 0 bila dianggap tidak ada"),
 ("out","w","Kecepatan sudut awal","=2*PI()*{n}/60","rad/s"),
 ("out","E","Energi kinetik 0.5 I w^2","=0.5*{I}*{w}^2","J"),
 ("out","Tr","Torsi rem diperlukan I w / ts - TL","={I}*{w}/{ts}-{TL}","N.m"),
 ("sec","Rem blok (short shoe) - data"),
 ("in","r","Radius tromol",150,"mm"),
 ("in","mub","Koefisien gesek blok",0.35,"-","Kayu/fiber ~ 0.25-0.4"),
 ("in","Fa","Gaya tuas",500,"N"),
 ("in","ll","Panjang tuas (dari engsel ke gaya)",400,"mm"),
 ("in","lb","Jarak engsel ke blok",100,"mm","Offset c diabaikan"),
 ("in","Ab","Luas blok",4000,"mm2"),
 ("in","pb","Tekanan izin blok",0.8,"MPa"),
 ("sec","Rem blok - hasil"),
 ("out","N","Gaya normal pada blok N = Fa l / lb","={Fa}*{ll}/{lb}","N"),
 ("out","Tb","Torsi rem mu N r","={mub}*{N}*{r}/1000","N.m"),
 ("out","pbs","Tekanan blok","={N}/{Ab}","MPa"),
 ("out","okb","Status rem blok",'=IF(AND({Tb}>={Tr},{pbs}<={pb}),"AMAN","TIDAK AMAN - torsi kurang / tekanan tinggi")',""),
 ("sec","Rem cakram - data"),
 ("in","ro","Radius luar bidang bantalan",140,"mm"),
 ("in","ri","Radius dalam bidang bantalan",90,"mm"),
 ("in","nd","Jumlah permukaan gesek",2,"-","Satu kaliper = 2"),
 ("in","mud","Koefisien gesek bantalan",0.4,"-"),
 ("in","Fd","Gaya jepit tiap bantalan",1500,"N"),
 ("in","Ad","Luas tiap bantalan",3000,"mm2"),
 ("in","pd","Tekanan izin bantalan",1.5,"MPa"),
 ("in","m","Massa cakram/rotor",5,"kg"),
 ("in","cp","Kalor jenis rotor",460,"J/kg.K","Baja/besi cor ~ 460"),
 ("sec","Rem cakram - hasil"),
 ("out","re","Radius efektif (ro + ri)/2","=({ro}+{ri})/2","mm"),
 ("out","Td","Torsi rem nd mu F re","={nd}*{mud}*{Fd}*{re}/1000","N.m"),
 ("out","pds","Tekanan bantalan","={Fd}/{Ad}","MPa"),
 ("out","dT","Kenaikan suhu per pengereman E/(m c)","={E}/({m}*{cp})","K","Tanpa pendinginan; pengereman berulang lebih tinggi"),
 ("out","Pav","Daya panas rata-rata E / ts","={E}/{ts}","W"),
 ("out","okd","Status rem cakram",'=IF(AND({Td}>={Tr},{pds}<={pd},{dT}<=200),"AMAN","TIDAK AMAN - torsi kurang / tekanan tinggi / suhu")',""),
], ["Rem blok model sederhana (blok pendek, tanpa efek offset). Rem tromol shoe panjang & self-energizing belum dimodel.", "Cek juga fade (penurunan gesek pada panas) dan keausan lapisan."])

# ================= Planetari & Sabuk timing =================
CFG = ["Ring tetap: masuk sun, keluar carrier","Carrier tetap: masuk sun, keluar ring","Sun tetap: masuk ring, keluar carrier"]
ws, a = sheet("Planetari", "RODA GIGI PLANETARI (sederhana: sun - planet - ring)", [
 ("sec","Data"),
 ("in","cfg","Konfigurasi (dropdown)",CFG[0],"","Tabel di kanan (F4)"),
 ("in","P","Daya masuk",7.5,"kW"),
 ("in","nin","Putaran masuk",1450,"rpm"),
 ("in","zs","Gigi sun",24,"-"),
 ("in","zp","Gigi planet",18,"-","Ring otomatis zr = zs + 2 zp"),
 ("in","np","Jumlah planet",3,"-"),
 ("in","m","Modul",3,"mm"),
 ("in","b","Lebar gigi",40,"mm"),
 ("in","sa","Tegangan lentur izin bahan",200,"MPa"),
 ("in","Ka","Faktor beban lebih/aplikasi",1.25,"-"),
 ("in","Kg","Faktor pembagian beban antar planet",1.15,"-","1.1 - 1.3"),
 ("in","eta","Efisiensi total",0.97,"-","~0.97 - 0.99 per tahap"),
 ("sec","Geometri"),
 ("out","zr","Gigi ring zr = zs + 2 zp","={zs}+2*{zp}","-"),
 ("out","ds","Diameter jarak bagi sun","={m}*{zs}","mm"),
 ("out","dp","Diameter jarak bagi planet","={m}*{zp}","mm"),
 ("out","dr","Diameter jarak bagi ring","={m}*{zr}","mm"),
 ("out","ac","Jarak sumbu sun - planet","=({ds}+{dp})/2","mm"),
 ("sec","Kinematika"),
 ("out","idx","Indeks konfigurasi","=MATCH({cfg},$F$5:$F$7,0)","-"),
 ("out","ns","Putaran sun","=CHOOSE({idx},{nin},{nin},0)","rpm"),
 ("out","nc","Putaran carrier","=CHOOSE({idx},{nin}/(1+{zr}/{zs}),0,{nin}/(1+{zs}/{zr}))","rpm"),
 ("out","nr","Putaran ring","=CHOOSE({idx},0,-{nin}*{zs}/{zr},{nin})","rpm"),
 ("out","nout","Putaran keluar","=CHOOSE({idx},{nc},{nr},{nc})","rpm","Tanda minus = arah berlawanan"),
 ("out","i","Rasio transmisi nin / nout","={nin}/{nout}","-"),
 ("out","nrel","Putaran sun relatif terhadap carrier","={ns}-{nc}","rpm"),
 ("sec","Torsi & gaya"),
 ("out","Tin","Torsi masuk","=9549*{P}/{nin}","N.m"),
 ("out","Tout","Torsi keluar |i| eta Tin","=ABS({i})*{eta}*{Tin}","N.m"),
 ("out","Ts","Torsi pada sun (pada mesh)","=CHOOSE({idx},{Tin},{Tin},{Tin}*{zs}/{zr})","N.m"),
 ("out","Ft","Gaya tangensial per mesh Kg*2000*Ts/(ds np)","={Kg}*2000*{Ts}/({ds}*{np})","N"),
 ("out","Fpin","Beban pada pin planet 2 Ft","=2*{Ft}","N"),
 ("out","v","Kecepatan keliling mesh","=PI()*{ds}*ABS({nrel})/60000","m/s"),
 ("sec","Tegangan lentur (Lewis)"),
 ("out","Kv","Faktor kecepatan 3.05/(3.05+v)","=3.05/(3.05+{v})","-"),
 ("out","Ys","Faktor bentuk sun","=0.154-0.912/{zs}","-"),
 ("out","Yp","Faktor bentuk planet","=0.154-0.912/{zp}","-"),
 ("out","ss","Tegangan sun","={Ka}*{Ft}/({Kv}*{b}*{m}*{Ys})","MPa"),
 ("out","sp","Tegangan planet","={Ka}*{Ft}/({Kv}*{b}*{m}*{Yp})","MPa"),
 ("out","SF1","Faktor keamanan sun","={sa}/{ss}","-"),
 ("out","SF2","Faktor keamanan planet (idler, izin x 0.7)","=0.7*{sa}/{sp}","-"),
 ("sec","Pemeriksaan geometri"),
 ("out","c1","Perakitan (zs + zr)/np bilangan bulat",'=IF(MOD({zs}+{zr},{np})=0,"OK","TIDAK BISA DIRAKIT")',""),
 ("out","c2","Planet tidak bersinggungan",'=IF(SIN(PI()/{np})>({zp}+2)/({zs}+{zp}),"OK","PLANET BERTABRAKAN")',""),
 ("out","c3","Gigi sun >= 17",'=IF({zs}>=17,"OK","z sun < 17")',""),
 ("out","ok","Status",'=IF(AND({c1}="OK",{c2}="OK",MIN({SF1},{SF2})>=1),"AMAN","PERIKSA butir di atas")',""),
], ["Stage tunggal, modul sama untuk sun/planet/ring (koaksial). Ring (gigi dalam) lebih kuat sehingga tidak dihitung.", "Pitting, kapasitas bantalan planet, dan getaran tidak dicek. Beberapa tahap: kalikan rasio dan efisiensi."])
ws.column_dimensions["F"].width = 48
put_table(ws, 4, 6, ["Konfigurasi"], [[x] for x in CFG], editable=False)
dv = DataValidation(type="list", formula1="=$F$5:$F$7", allow_blank=False); ws.add_data_validation(dv); dv.add(a["cfg"])

TPROF = [("HTD 3M",3,15),("HTD 5M",5,25),("HTD 8M",8,40),("HTD 14M",14,80),("XL (5.08)",5.08,10),("L (9.525)",9.525,22),("H (12.7)",12.7,30),("T5",5,12),("T10",10,28)]
WIDTHS = [6,9,10,12,15,20,25,30,40,50,55,70,85,100]
ws, a = sheet("SabukTiming", "SABUK TIMING (synchronous belt) - profil, lebar, panjang, jumlah gigi", [
 ("sec","Data"),
 ("in","P","Daya",3,"kW"),
 ("in","n1","Putaran puli kecil",1450,"rpm"),
 ("in","prof","Profil sabuk (dropdown)","HTD 8M","","Tabel di kanan (F4)"),
 ("in","app","Jenis beban (dropdown)",APPS[1][0],"","Tabel di F16"),
 ("in","z1","Gigi puli kecil",22,"-"),
 ("in","z2","Gigi puli besar",44,"-"),
 ("in","C","Jarak sumbu perkiraan",300,"mm"),
 ("sec","Data profil"),
 ("out","idx","Baris profil","=MATCH({prof},$F$5:$F$13,0)","-"),
 ("out","p","Pitch","=INDEX($G$5:$G$13,{idx})","mm"),
 ("out","Fp","Tarikan izin per lebar","=INDEX($H$5:$H$13,{idx})","N/mm","Nilai perkiraan; ganti dari katalog"),
 ("out","fc","Faktor servis","=VLOOKUP({app},$F$17:$G$20,2,FALSE)","-"),
 ("sec","Geometri"),
 ("out","i","Rasio","={z2}/{z1}","-"),
 ("out","n2","Putaran puli besar","={n1}/{i}","rpm"),
 ("out","d1","Diameter pitch puli kecil","={p}*{z1}/PI()","mm"),
 ("out","d2","Diameter pitch puli besar","={p}*{z2}/PI()","mm"),
 ("out","v","Kecepatan sabuk","=PI()*{d1}*{n1}/60000","m/s"),
 ("out","th","Sudut kontak puli kecil","=PI()-2*ASIN(({d2}-{d1})/(2*{C}))","rad"),
 ("out","thd","Sudut kontak puli kecil","=DEGREES({th})","deg"),
 ("out","zm","Gigi dalam kontak (puli kecil)","={z1}*{th}/(2*PI())","-","Minimum 6"),
 ("out","Kz","Faktor gigi kontak min(1; zm/6)","=MIN(1,{zm}/6)","-"),
 ("out","Lp","Panjang pitch hitung","=2*{C}+PI()/2*({d1}+{d2})+({d2}-{d1})^2/(4*{C})","mm"),
 ("out","nb","Jumlah gigi sabuk (dibulatkan ke atas)","=ROUNDUP({Lp}/{p},0)","gigi"),
 ("out","Ls","Panjang pitch sabuk","={nb}*{p}","mm"),
 ("out","Ca","Jarak sumbu sebenarnya","=((2*{Ls}-PI()*({d1}+{d2}))+SQRT((2*{Ls}-PI()*({d1}+{d2}))^2-8*({d2}-{d1})^2))/8","mm"),
 ("sec","Beban & lebar"),
 ("out","Fe","Gaya efektif Fe = 1000 P / v","=1000*{P}/{v}","N"),
 ("out","Fd","Gaya rencana Fd = fc Fe","={fc}*{Fe}","N"),
 ("out","br","Lebar sabuk diperlukan Fd/(Fp Kz)","={Fd}/({Fp}*{Kz})","mm"),
 ("out","bs","Lebar standar terdekat","=INDEX($J$5:$J$18,COUNTIF($J$5:$J$18,\"<\"&{br})+1)","mm"),
 ("out","SF","Kapasitas / Fd","={Fp}*{bs}*{Kz}/{Fd}","-"),
 ("out","Fsh","Beban poros perkiraan 1.2 Fe","=1.2*{Fe}","N","Perkiraan; sabuk timing berpratekan rendah"),
 ("sec","Pemeriksaan"),
 ("out","c1","Gigi dalam kontak",'=IF({zm}>=6,"OK","< 6 gigi - perbesar sudut kontak")',""),
 ("out","c2","Kecepatan",'=IF({v}<=40,"OK","TERLALU CEPAT")',""),
 ("out","c3","Lebar tersedia",'=IF({br}<=MAX($J$5:$J$18),"OK","LEBAR MELEBIHI TABEL")',""),
 ("out","ok","Status",'=IF(AND({c1}="OK",{c2}="OK",{c3}="OK",{SF}>=1),"AMAN","PERIKSA butir di atas")',""),
], ["Tabel profil & lebar bersifat perkiraan - WAJIB cek katalog pabrik (Gates, Optibelt, Contitech). Flens puli pada salah satu sisi.", "Bila yang dimaksud rantai timing mesin (roller/silent chain), pakai sheet Rantai."])
ws.column_dimensions["F"].width = 46
for c in "GHIJ": ws.column_dimensions[c].width = 14
put_table(ws, 4, 6, ["Profil","Pitch (mm)","Tarikan izin (N/mm lebar)"], [list(x) for x in TPROF])
put_table(ws, 16, 6, ["Jenis beban (<=10 jam/hari)","Faktor servis"], [list(x) for x in APPS])
put_table(ws, 4, 10, ["Lebar standar (mm)"], [[w] for w in WIDTHS])
dv = DataValidation(type="list", formula1="=$F$5:$F$13", allow_blank=False); ws.add_data_validation(dv); dv.add(a["prof"])
dv2 = DataValidation(type="list", formula1="=$F$17:$F$20", allow_blank=False); ws.add_data_validation(dv2); dv2.add(a["app"])

# ================= Poros luwes & Cam =================
sheet("PorosLuwes", "POROS LUWES - puntir, kecepatan kritis lateral, poros fleksibel (kabel)", [
 ("sec","Poros pejal/berongga - puntir"),
 ("in","T","Torsi",150,"N.m"),
 ("in","L","Panjang poros",800,"mm"),
 ("in","d","Diameter luar",40,"mm"),
 ("in","di","Diameter dalam (0 = pejal)",0,"mm"),
 ("in","G","Modulus geser",79300,"MPa"),
 ("in","lim","Batas puntir",0.5,"deg/m","0.25-0.5 umum; 0.0 .. lebih ketat untuk presisi"),
 ("out","J","Momen inersia polar J","=PI()*({d}^4-{di}^4)/32","mm4"),
 ("out","th","Sudut puntir T L /(G J)","={T}*1000*{L}/({G}*{J})","rad"),
 ("out","thd","Sudut puntir","=DEGREES({th})","deg"),
 ("out","thm","Sudut puntir per meter","={thd}/({L}/1000)","deg/m"),
 ("out","kt","Kekakuan puntir G J / L","={G}*{J}/{L}/1000","N.m/rad"),
 ("out","ta","Tegangan geser 16 T d /(pi (d^4-di^4))","=16*{T}*1000*{d}/(PI()*({d}^4-{di}^4))","MPa"),
 ("out","okt","Status puntir",'=IF({thm}<={lim},"AMAN","TERLALU LUWES - perbesar d atau perpendek")',""),
 ("sec","Kecepatan kritis lateral (tumpuan sederhana, 1 cakram di tengah)"),
 ("in","E","Modulus elastis",207000,"MPa"),
 ("in","rho","Massa jenis",7850,"kg/m3"),
 ("in","md","Massa cakram/rotor di tengah",10,"kg"),
 ("in","nop","Putaran operasi",1450,"rpm"),
 ("out","I","Momen inersia penampang I","=PI()*({d}^4-{di}^4)/64","mm4"),
 ("out","ms","Massa poros","={rho}*PI()/4*({d}^2-{di}^2)*{L}/1000000000","kg"),
 ("out","kb","Kekakuan lateral 48 E I / L^3","=48*{E}*{I}/{L}^3","N/mm"),
 ("out","wn","Frekuensi kritis sqrt(k /(md + 0.4857 ms))","=SQRT({kb}*1000/({md}+0.4857*{ms}))","rad/s"),
 ("out","nc","Putaran kritis","={wn}*60/(2*PI())","rpm"),
 ("out","rt","Rasio n operasi / n kritis","={nop}/{nc}","-","Hindari 0.7 - 1.3"),
 ("out","okc","Status kecepatan kritis",'=IF(OR({rt}<0.7,{rt}>1.3),"AMAN","DEKAT KECEPATAN KRITIS")',""),
 ("sec","Poros fleksibel (kabel) - data katalog"),
 ("in","Tr","Torsi nominal kabel (katalog)",3,"N.m"),
 ("in","Rm","Radius lengkung minimum (katalog)",150,"mm"),
 ("in","R","Radius lengkung terpasang",300,"mm"),
 ("in","Pf","Daya yang ditransmisikan",0.15,"kW"),
 ("in","nf","Putaran kabel",1000,"rpm"),
 ("in","fs","Faktor servis",1.5,"-"),
 ("out","Tn","Torsi diperlukan fs * 9549 P / n","={fs}*9549*{Pf}/{nf}","N.m"),
 ("out","kbd","Faktor penurunan lengkung min(1; R/Rm)","=MIN(1,{R}/{Rm})","-","Perkiraan; ikuti kurva pabrik"),
 ("out","Tc","Torsi izin pada lengkung Tr x faktor","={Tr}*{kbd}","N.m"),
 ("out","okf","Status kabel",'=IF(AND({R}>={Rm},{Tc}>={Tn}),"AMAN","TIDAK AMAN - radius kecil / torsi kurang")',""),
], ["Poros luwes di sini = puntir & kecepatan kritis lentur poros, ditambah pemilihan kabel fleksibel dari katalog.", "Kecepatan kritis dihitung pendekatan Rayleigh (1 massa terpusat); beberapa cakram: gunakan Dunkerley."])

CAMS = ["Harmonik sederhana (SHM)","Sikloid"]
ws, a = sheet("Cam", "CAM & FOLLOWER translasi dengan rol - gerakan naik (rise)", [
 ("sec","Data"),
 ("in","law","Hukum gerak (dropdown)",CAMS[1],"","Tabel di kanan (F2)"),
 ("in","h","Langkah naik",15,"mm"),
 ("in","be","Sudut naik beta",90,"deg"),
 ("in","n","Putaran cam",600,"rpm"),
 ("in","Rb","Radius lingkaran dasar",40,"mm"),
 ("in","Rr","Radius rol",10,"mm"),
 ("in","mf","Massa ekuivalen follower",0.3,"kg"),
 ("in","ks","Kekakuan pegas",3,"N/mm"),
 ("in","Fo","Gaya awal pegas",20,"N"),
 ("sec","Gerak"),
 ("out","il","Indeks hukum gerak","=MATCH({law},$F$2:$F$3,0)","-"),
 ("out","w","Kecepatan sudut cam","=2*PI()*{n}/60","rad/s"),
 ("out","br","Beta","=RADIANS({be})","rad"),
 ("out","Rp","Radius lingkaran pitch Rb + Rr","={Rb}+{Rr}","mm"),
 ("out","vmax","Kecepatan follower maks","=CHOOSE({il},PI()*{h}*{w}/(2*{br}),2*{h}*{w}/{br})","mm/s"),
 ("out","amax","Percepatan maks","=CHOOSE({il},PI()^2*{h}*{w}^2/(2*{br}^2),2*PI()*{h}*{w}^2/{br}^2)","mm/s2"),
 ("out","jmax","Jerk maks",'=IF({il}=2,4*PI()^2*{h}*{w}^3/{br}^3,"tak hingga (kejut)")',"mm/s3"),
 ("out","pmax","Sudut tekan maksimum (tabel)","=MAX($K$6:$K$26)","deg"),
 ("out","rmin","Radius lengkung pitch minimum (tabel)","=MIN($L$6:$L$26)","mm"),
 ("out","mg","Margin gaya pegas minimum (tabel)","=MIN($M$6:$M$26)","N"),
 ("sec","Pemeriksaan"),
 ("out","c1","Sudut tekan <= 30 deg",'=IF({pmax}<=30,"OK","SUDUT TEKAN TINGGI - perbesar Rb")',""),
 ("out","c2","Radius lengkung > radius rol",'=IF({rmin}>{Rr},"OK","UNDERCUT - kecilkan rol/perbesar Rb")',""),
 ("out","c3","Pegas menjaga kontak",'=IF({mg}>0,"OK","FOLLOWER LOMPAT - tambah pegas")',""),
 ("out","ok","Status",'=IF(AND({c1}="OK",{c2}="OK",{c3}="OK"),"AMAN","PERIKSA butir di atas")',""),
], ["Hanya fase naik (rise); dwell/return simetris. Tabel & grafik di kanan menampilkan s, v, a, sudut tekan, radius lengkung.", "Follower rol translasi sejajar sumbu (offset 0). Tegangan kontak (Hertz) belum dicek."])
ws.column_dimensions["F"].width = 28
for c in "GHIJKLM": ws.column_dimensions[c].width = 13
put_table(ws, 1, 6, ["Hukum gerak"], [[x] for x in CAMS], editable=False)
for r in (2,3):
    pass
hdr = ["theta (deg)","x = theta/beta","s (mm)","v (mm/s)","a (mm/s2)","Sudut tekan (deg)","Radius pitch (mm)","Margin pegas (N)"]
for j, hh in enumerate(hdr):
    c = ws.cell(5, 6 + j, hh); c.font = Font(bold=True, color="FFFFFF"); c.fill = HEAD_FILL; c.border = BOX
    c.alignment = Alignment(wrap_text=True, horizontal="center")
il, hh_, br_, w_, Rp_, be_ = a["il"], a["h"], a["br"], a["w"], a["Rp"], a["be"]
mf_, ks_, Fo_ = a["mf"], a["ks"], a["Fo"]
for k in range(21):
    r = 6 + k
    ws[f"F{r}"] = f"=G{r}*{be_}"
    ws[f"G{r}"] = k / 20
    ws[f"H{r}"] = f"={hh_}*CHOOSE({il},(1-COS(PI()*G{r}))/2,G{r}-SIN(2*PI()*G{r})/(2*PI()))"
    sp = f"({hh_}/{br_}*CHOOSE({il},PI()/2*SIN(PI()*G{r}),1-COS(2*PI()*G{r})))"
    spp = f"({hh_}/{br_}^2*CHOOSE({il},PI()^2/2*COS(PI()*G{r}),2*PI()*SIN(2*PI()*G{r})))"
    ws[f"I{r}"] = f"={sp}*{w_}"
    ws[f"J{r}"] = f"={spp}*{w_}^2"
    ws[f"K{r}"] = f"=DEGREES(ATAN(ABS({sp})/({Rp_}+H{r})))"
    den = f"(({Rp_}+H{r})^2+2*{sp}^2-({Rp_}+H{r})*{spp})"
    ws[f"L{r}"] = f"=IF({den}>0,(({Rp_}+H{r})^2+{sp}^2)^1.5/{den},1000000)"
    ws[f"M{r}"] = f"={Fo_}+{ks_}*H{r}+{mf_}*J{r}/1000"
    for col in "FGHIJKLM":
        ws[f"{col}{r}"].number_format = "0.00"; ws[f"{col}{r}"].border = BOX
        if col != "G": ws[f"{col}{r}"].fill = OUT_FILL
dv = DataValidation(type="list", formula1="=$F$2:$F$3", allow_blank=False); ws.add_data_validation(dv); dv.add(a["law"])
from openpyxl.chart import ScatterChart, Reference, Series
for title, col, anchor in (("Perpindahan s (mm)", 8, "F29"), ("Percepatan a (mm/s2)", 10, "F46")):
    ch = ScatterChart(); ch.title = title; ch.style = 13; ch.height = 7.5; ch.width = 16
    ch.x_axis.title = "theta (deg)"; ch.legend = None
    xs = Reference(ws, min_col=6, min_row=6, max_row=26)
    ys = Reference(ws, min_col=col, min_row=6, max_row=26)
    se = Series(ys, xs, title=title); se.marker.symbol = "none"; ch.series.append(se)
    ch.x_axis.delete = False; ch.y_axis.delete = False
    ws.add_chart(ch, anchor)

# ================= Batang torsi & ulir daya =================
sheet("BatangTorsi", "PEGAS BATANG TORSI (torsion bar) - batang bulat pejal / berongga", [
 ("sec","Data"),
 ("in","d","Diameter luar batang",22,"mm"),
 ("in","di","Diameter dalam (0 = pejal)",0,"mm"),
 ("in","L","Panjang efektif",900,"mm"),
 ("in","G","Modulus geser",79300,"MPa"),
 ("in","r","Panjang lengan beban",300,"mm"),
 ("in","F","Gaya kerja pada ujung lengan",2500,"N"),
 ("in","Ssy","Tegangan geser izin",700,"MPa","Prasetel baja pegas ~700 - 1000; tanpa prasetel ~ 500"),
 ("in","thl","Batas sudut puntir",40,"deg","Dari sudut kerja yang diizinkan"),
 ("sec","Hasil"),
 ("out","J","Momen inersia polar J","=PI()*({d}^4-{di}^4)/32","mm4"),
 ("out","T","Torsi T = F r","={F}*{r}","N.mm"),
 ("out","kt","Kekakuan puntir G J / L","={G}*{J}/{L}","N.mm/rad"),
 ("out","th","Sudut puntir T L /(G J)","={T}/{kt}","rad"),
 ("out","thd","Sudut puntir","=DEGREES({th})","deg"),
 ("out","y","Defleksi di ujung lengan th r","={th}*{r}","mm"),
 ("out","kw","Kekakuan pada ujung lengan F / y","={F}/{y}","N/mm"),
 ("out","tau","Tegangan geser 16 T d /(pi (d^4-di^4))","=16*{T}*{d}/(PI()*({d}^4-{di}^4))","MPa"),
 ("out","SF","Faktor keamanan Ssy / tau","={Ssy}/{tau}","-"),
 ("out","U","Energi tersimpan 0.5 T th","=0.5*{T}*{th}/1000","J"),
 ("out","ok","Status",'=IF(AND({SF}>=1,{thd}<={thl}),"AMAN","PERIKSA (tegangan tinggi atau sudut puntir > batas)")',""),
], ["Ujung batang (serration/heksagon) menimbulkan konsentrasi tegangan; panjang efektif perlu menambah bagian ujung.", "Fatigue tidak dicek; prasetel (presetting) searah beban meningkatkan umur."])

THREADS = [("Persegi (square)",0),("ACME 29 deg",14.5),("Trapesium ISO 30 deg",15)]
ws, a = sheet("UlirDaya", "SAMBUNGAN ULIR DAYA (power screw) - torsi, efisiensi, tegangan, tekuk", [
 ("sec","Data"),
 ("in","th","Tipe ulir (dropdown)",THREADS[2][0],"","Tabel di kanan (F4)"),
 ("in","d","Diameter nominal (luar)",36,"mm"),
 ("in","p","Pitch",6,"mm"),
 ("in","ns","Jumlah ulir (start)",1,"-"),
 ("in","F","Beban aksial",20000,"N"),
 ("in","mu","Gesek ulir",0.15,"-","Baja-perunggu berminyak ~0.1 - 0.15"),
 ("in","muc","Gesek kerah/thrust bearing",0.12,"-","0.01 bila bantalan rol"),
 ("in","rc","Radius rata-rata kerah",25,"mm","0 bila tidak ada kerah"),
 ("in","H","Tinggi mur",50,"mm"),
 ("in","wr","Tebal akar ulir sebagai fraksi pitch",0.65,"-","Persegi 0.5; ACME ~0.65"),
 ("in","Sy","Tegangan luluh poros ulir",350,"MPa"),
 ("in","pa","Tekanan tumpu izin mur",12,"MPa","Perunggu ~ 10-17; baja-baja ~ 6-10"),
 ("in","Lc","Panjang bebas tekan",500,"mm","Untuk cek tekuk"),
 ("in","Kc","Faktor ujung (K)",2,"-","1 sendi-sendi; 0.5 jepit-jepit; 2 jepit-bebas"),
 ("in","E","Modulus elastis",207000,"MPa"),
 ("in","n","Putaran ulir",100,"rpm"),
 ("sec","Geometri"),
 ("out","it","Baris tipe ulir","=MATCH({th},$F$5:$F$7,0)","-"),
 ("out","al","Setengah sudut ulir (alpha)","=INDEX($G$5:$G$7,{it})","deg"),
 ("out","l","Lead l = ns p","={ns}*{p}","mm"),
 ("out","dm","Diameter rata-rata d - p/2","={d}-{p}/2","mm"),
 ("out","dr","Diameter akar d - p","={d}-{p}","mm"),
 ("out","sec","sec alpha (setengah sudut)","=1/COS(RADIANS({al}))","-"),
 ("sec","Torsi & efisiensi"),
 ("out","Tu","Torsi mengangkat","={F}*{dm}/2*({l}+PI()*{mu}*{dm}*{sec})/(PI()*{dm}-{mu}*{l}*{sec})+{F}*{muc}*{rc}","N.mm"),
 ("out","Tl","Torsi menurunkan","={F}*{dm}/2*(PI()*{mu}*{dm}*{sec}-{l})/(PI()*{dm}+{mu}*{l}*{sec})+{F}*{muc}*{rc}","N.mm"),
 ("out","eta","Efisiensi F l /(2 pi T)","={F}*{l}/(2*PI()*{Tu})","-"),
 ("out","sl","Swakunci (ulir saja)",'=IF(PI()*{mu}*{dm}*{sec}>{l},"Ya - swakunci","TIDAK swakunci - perlu rem")',""),
 ("out","vv","Kecepatan gerak mur","={n}*{l}","mm/min"),
 ("out","Pw","Daya penggerak T w","={Tu}/1000*2*PI()*{n}/60","W"),
 ("sec","Tegangan"),
 ("out","sg","Tegangan aksial 4 F /(pi dr^2)","=4*{F}/(PI()*{dr}^2)","MPa"),
 ("out","tg","Tegangan geser puntir 16 T /(pi dr^3)","=16*{Tu}/(PI()*{dr}^3)","MPa"),
 ("out","sv","Tegangan von Mises","=SQRT({sg}^2+3*{tg}^2)","MPa"),
 ("out","SF1","Faktor keamanan Sy / sigma_vm","={Sy}/{sv}","-"),
 ("out","nt","Jumlah ulir menahan beban H / p","={H}/{p}","-"),
 ("out","pb","Tekanan tumpu ulir 2 F /(pi dm nt p)","=2*{F}/(PI()*{dm}*{nt}*{p})","MPa"),
 ("out","ts","Geser akar ulir poros F /(pi dr nt wr p)","={F}/(PI()*{dr}*{nt}*{wr}*{p})","MPa"),
 ("sec","Tekuk"),
 ("out","lam","Kelangsingan Kc Lc /(dr/4)","={Kc}*{Lc}/({dr}/4)","-"),
 ("out","lc","Kelangsingan batas sqrt(2 pi^2 E/Sy)","=SQRT(2*PI()^2*{E}/{Sy})","-"),
 ("out","Fcr","Beban kritis (Euler / Johnson)","=IF({lam}>={lc},PI()^2*{E}*PI()*{dr}^4/64/({Kc}*{Lc})^2,PI()*{dr}^2/4*{Sy}*(1-{Sy}*{lam}^2/(4*PI()^2*{E})))","N"),
 ("out","nb","Faktor keamanan tekuk","={Fcr}/{F}","-","Disarankan >= 3 - 5"),
 ("out","ok","Status",'=IF(AND({SF1}>=2,{pb}<={pa},{nb}>=3),"AMAN","PERIKSA (tegangan, tumpu mur, atau tekuk)")',""),
], ["Ulir tunggal sebagai pendekatan; kerah dan bantalan thrust menambah torsi. Fatigue ulir dan keausan mur tidak dicek.", "Swakunci tidak boleh diandalkan bila ada getaran - pakai rem/penahan beban."])
ws.column_dimensions["F"].width = 28
put_table(ws, 4, 6, ["Tipe ulir","Setengah sudut (deg)"], [list(x) for x in THREADS], editable=False)
dv = DataValidation(type="list", formula1="=$F$5:$F$7", allow_blank=False); ws.add_data_validation(dv); dv.add(a["th"])

# ================= Poros engkol & roda gila =================
sheet("PorosEngkol", "POROS ENGKOL (center crankshaft, satu throw) - pin, web, journal", [
 ("sec","Beban gas"),
 ("in","D","Diameter silinder (bore)",100,"mm"),
 ("in","pm","Tekanan gas maksimum (crank di TMA)",4,"MPa"),
 ("in","p2","Tekanan gas pada sudut torsi maks",1.5,"MPa"),
 ("in","th","Sudut engkol pada torsi maksimum",30,"deg","Dari TMA"),
 ("in","r","Radius engkol",60,"mm","Langkah = 2 r"),
 ("in","nl","Rasio batang penghubung / radius engkol l/r",4,"-"),
 ("sec","Dimensi"),
 ("in","dp","Diameter crankpin",60,"mm"),
 ("in","lp","Panjang crankpin",70,"mm"),
 ("in","dj","Diameter journal utama",60,"mm"),
 ("in","lc","Panjang bantalan utama",80,"mm"),
 ("in","w","Lebar web",90,"mm"),
 ("in","tw","Tebal web",35,"mm"),
 ("sec","Bahan"),
 ("in","Sy","Tegangan luluh bahan",450,"MPa"),
 ("in","SF","Faktor keamanan",3,"-"),
 ("in","pba","Tekanan izin bantalan crankpin",8,"MPa","Perunggu/babbitt 5 - 10"),
 ("sec","Kasus 1: crank di TMA (bending maksimum)"),
 ("out","Fp","Gaya gas Fp = pi D^2 pm /4","=PI()*{D}^2*{pm}/4","N"),
 ("out","R1","Reaksi tiap bantalan Fp/2","={Fp}/2","N"),
 ("out","b","Jarak bantalan ke pin lc/2 + tw + lp/2","={lc}/2+{tw}+{lp}/2","mm"),
 ("out","sa","Tegangan lentur izin Sy/SF","={Sy}/{SF}","MPa"),
 ("out","ta","Tegangan geser izin Sy/(2 SF)","={Sy}/(2*{SF})","MPa"),
 ("out","pb","Tekanan bantalan crankpin Fp/(dp lp)","={Fp}/({dp}*{lp})","MPa"),
 ("out","Mp","Momen crankpin Fp lp/4","={Fp}*{lp}/4","N.mm"),
 ("out","sp","Tegangan lentur crankpin","=32*{Mp}/(PI()*{dp}^3)","MPa"),
 ("out","dpm","Diameter crankpin minimum (lentur)","=(32*{Mp}/(PI()*{sa}))^(1/3)","mm"),
 ("out","Mw","Momen web R1 (b - lc/2 - tw/2)","={R1}*({b}-{lc}/2-{tw}/2)","N.mm"),
 ("out","sw","Tegangan web R1/(w tw) + 6 Mw/(w tw^2)","={R1}/({w}*{tw})+6*{Mw}/({w}*{tw}^2)","MPa"),
 ("out","Mj","Momen journal R1 (b - lc/2)","={R1}*({b}-{lc}/2)","N.mm"),
 ("out","sj","Tegangan lentur journal","=32*{Mj}/(PI()*{dj}^3)","MPa"),
 ("sec","Kasus 2: torsi maksimum"),
 ("out","phi","Sudut batang penghubung phi = asin(sin(th)/n)","=DEGREES(ASIN(SIN(RADIANS({th}))/{nl}))","deg"),
 ("out","F2","Gaya gas Fp2","=PI()*{D}^2*{p2}/4","N"),
 ("out","Ft","Gaya tangensial Fp2 sin(th+phi)/cos(phi)","={F2}*SIN(RADIANS({th}+{phi}))/COS(RADIANS({phi}))","N"),
 ("out","Fr","Gaya radial Fp2 cos(th+phi)/cos(phi)","={F2}*COS(RADIANS({th}+{phi}))/COS(RADIANS({phi}))","N"),
 ("out","T","Torsi poros T = Ft r","={Ft}*{r}/1000","N.m"),
 ("out","M2","Momen lentur journal (Fr/2)(b - lc/2)","={Fr}/2*({b}-{lc}/2)","N.mm"),
 ("out","Me","Momen ekivalen sqrt(M^2+T^2)","=SQRT({M2}^2+({T}*1000)^2)","N.mm"),
 ("out","dmin","Diameter journal minimum","=(16*{Me}/(PI()*{ta}))^(1/3)","mm"),
 ("sec","Pemeriksaan"),
 ("out","c1","Tekanan bantalan crankpin",'=IF({pb}<={pba},"OK","TERLALU TINGGI")',""),
 ("out","c2","Crankpin (lentur)",'=IF({sp}<={sa},"OK","TIDAK AMAN")',""),
 ("out","c3","Web",'=IF({sw}<={sa},"OK","TIDAK AMAN")',""),
 ("out","c4","Journal",'=IF(AND({sj}<={sa},{dj}>={dmin}),"OK","TIDAK AMAN")',""),
 ("out","ok","Status",'=IF(AND({c1}="OK",{c2}="OK",{c3}="OK",{c4}="OK"),"AMAN","PERIKSA butir di atas")',""),
], ["Model: engkol tengah (center crank), beban statis puncak; gaya inersia dan fatigue belum masuk.", "Mulai dari ukuran perkiraan, lalu perbesar bagian yang berstatus TIDAK AMAN."])

FW = ["Cincin tipis (rim)","Cakram pejal"]
ws, a = sheet("RodaGila", "RODA GILA (flywheel) - inersia, dimensi, tegangan", [
 ("sec","Data"),
 ("in","P","Daya rata-rata",10,"kW"),
 ("in","n","Putaran rata-rata",1000,"rpm"),
 ("in","ncyc","Putaran per siklus",2,"rev","4-langkah = 2; 2-langkah/press = 1"),
 ("in","q","Fluktuasi energi ΔE / E siklus",1,"-","Dari luas diagram torsi (Shigley); 1 sbg awal"),
 ("in","Cs","Koefisien fluktuasi Cs",0.05,"-","Mesin umum 0.02 - 0.05; generator 0.003"),
 ("in","ty","Tipe roda gila (dropdown)",FW[0],"","Tabel di kanan (F4)"),
 ("in","Dm","Diameter rata-rata rim / diameter cakram",500,"mm"),
 ("in","b","Lebar aksial rim (hanya untuk rim)",80,"mm"),
 ("in","rho","Massa jenis",7200,"kg/m3","Besi cor 7200; baja 7850"),
 ("in","sa","Tegangan izin bahan",20,"MPa","Besi cor ~ 15-25; baja ~ 100 (tipikal)"),
 ("in","nu","Rasio Poisson",0.3,"-"),
 ("sec","Inersia yang dibutuhkan"),
 ("out","it","Indeks tipe","=MATCH({ty},$F$5:$F$6,0)","-"),
 ("out","w","Kecepatan sudut rata-rata","=2*PI()*{n}/60","rad/s"),
 ("out","Tm","Torsi rata-rata 9549 P / n","=9549*{P}/{n}","N.m"),
 ("out","Ec","Energi per siklus Tm 2 pi ncyc","={Tm}*2*PI()*{ncyc}","J"),
 ("out","dE","Fluktuasi energi ΔE = q Ec","={q}*{Ec}","J"),
 ("out","I","Inersia diperlukan I = ΔE/(Cs w^2)","={dE}/({Cs}*{w}^2)","kg.m2"),
 ("sec","Dimensi"),
 ("out","m","Massa roda gila","=IF({it}=1,{I}/({Dm}/2000)^2,2*{I}/({Dm}/2000)^2)","kg"),
 ("out","vol","Volume bahan","={m}/{rho}*1000000000","mm3"),
 ("out","tt","Tebal radial rim (rim) / tebal aksial cakram","=IF({it}=1,{vol}/(PI()*{Dm}*{b}),{vol}/(PI()*({Dm}/2)^2))","mm"),
 ("out","rt","Rasio tebal / diameter (rim)","=IF({it}=1,{tt}/{Dm},\"-\")","-","Rim tipis: < 0.25"),
 ("sec","Tegangan"),
 ("out","v","Kecepatan keliling rim","={w}*{Dm}/2000","m/s"),
 ("out","sg","Tegangan maks","=IF({it}=1,{rho}*{v}^2/1000000,(3+{nu})/8*{rho}*{v}^2/1000000)","MPa","Rim: rho v^2; cakram pejal: (3+nu)/8 rho v^2"),
 ("out","SF","Faktor keamanan","={sa}/{sg}","-"),
 ("out","nb","Putaran meledak (perkiraan) n sqrt(SF)","={n}*SQRT({SF})","rpm","Batas kasar; rancang SF >= 3"),
 ("out","ok","Status",'=IF(AND({SF}>=3,IF({it}=1,{rt}<=0.25,TRUE)),"AMAN","PERIKSA (SF < 3 atau rim terlalu tebal)")',""),
], ["Tegangan lengan/hub, sambungan baut, dan keseimbangan dinamis tidak dicek. Pertimbangkan batas kecepatan keliling bahan.", "Untuk mesin dengan beban berubah: baca ΔE dari diagram torsi sebenarnya."])
ws.column_dimensions["F"].width = 28
put_table(ws, 4, 6, ["Tipe"], [[x] for x in FW], editable=False)
dv = DataValidation(type="list", formula1="=$F$5:$F$6", allow_blank=False); ws.add_data_validation(dv); dv.add(a["ty"])

# ================= Paku keling & sambungan tekan =================
RJ = [("Tumpang (lap) - geser tunggal",1.0),("Butt cover ganda - geser ganda",1.875)]
ws, a = sheet("PakuKeling", "SAMBUNGAN PAKU KELING - kekuatan per pitch dan efisiensi", [
 ("sec","Data (per satu pitch)"),
 ("in","jt","Tipe sambungan (dropdown)",RJ[0][0],"","Tabel di kanan (F4)"),
 ("in","t","Tebal pelat",10,"mm"),
 ("in","d","Diameter lubang paku keling",20,"mm"),
 ("in","p","Pitch (jarak antar paku sebaris)",70,"mm","Minimum 2 d (umumnya >= 3 d)"),
 ("in","n","Jumlah paku per pitch",2,"-","Baris tunggal 1, ganda 2, dst."),
 ("in","m","Jarak tepi ke pusat lubang",30,"mm","Minimum 1.5 d"),
 ("in","F","Beban per pitch",30000,"N"),
 ("sec","Tegangan izin"),
 ("in","st","Tarik pelat",90,"MPa"),
 ("in","ts","Geser paku keling",70,"MPa"),
 ("in","sc","Tumpu (crushing)",140,"MPa"),
 ("sec","Kekuatan per pitch"),
 ("out","ij","Baris tipe","=MATCH({jt},$F$5:$F$6,0)","-"),
 ("out","fs","Faktor bidang geser","=INDEX($G$5:$G$6,{ij})","-"),
 ("out","Pt","Sobek pelat antar lubang (p - d) t st","=({p}-{d})*{t}*{st}","N"),
 ("out","Ps","Geser paku n fs (pi/4) d^2 ts","={n}*{fs}*PI()/4*{d}^2*{ts}","N"),
 ("out","Pc","Tumpu paku/pelat n d t sc","={n}*{d}*{t}*{sc}","N"),
 ("out","Pm","Kekuatan sambungan min(Pt, Ps, Pc)","=MIN({Pt},{Ps},{Pc})","N"),
 ("out","Pf","Kekuatan pelat utuh p t st","={p}*{t}*{st}","N"),
 ("out","eta","Efisiensi sambungan Pm / Pf","={Pm}/{Pf}","-"),
 ("out","mode","Mode kegagalan",'=IF({Pm}={Pt},"Sobek pelat",IF({Pm}={Ps},"Geser paku","Tumpu"))',""),
 ("out","SF","Faktor keamanan Pm / F","={Pm}/{F}","-"),
 ("sec","Pemeriksaan geometri"),
 ("out","c1","Pitch >= 2 d",'=IF({p}>=2*{d},"OK","PITCH TERLALU KECIL")',""),
 ("out","c2","Jarak tepi >= 1.5 d",'=IF({m}>=1.5*{d},"OK","TEPI TERLALU DEKAT")',""),
 ("out","ok","Status",'=IF(AND({SF}>=1,{c1}="OK",{c2}="OK"),"AMAN","PERIKSA butir di atas")',""),
], ["Metode klasik (Khurmi/Sularso). Kode bejana tekan (ASME/SNI) memakai faktor efisiensi dan tegangan izin sendiri.", "Beban eksentris pada kelompok paku keling dan fatigue tidak dicek."])
ws.column_dimensions["F"].width = 34
put_table(ws, 4, 6, ["Tipe","Faktor geser"], [list(x) for x in RJ])
dv = DataValidation(type="list", formula1="=$F$5:$F$6", allow_blank=False); ws.add_data_validation(dv); dv.add(a["jt"])

sheet("SambunganTekan", "SAMBUNGAN TEKAN (press/shrink fit) - tekanan kontak, torsi, tegangan", [
 ("sec","Data"),
 ("in","d","Diameter nominal sambungan",50,"mm"),
 ("in","di","Diameter dalam poros (0 = pejal)",0,"mm"),
 ("in","D","Diameter luar naf (hub)",90,"mm"),
 ("in","L","Panjang sambungan",60,"mm"),
 ("in","dl","Interferensi diametral (nominal)",0.05,"mm","Mis. 0.05 mm = 50 um"),
 ("in","Rz","Jumlah kekasaran Rz poros + naf",10,"um","Rugi interferensi ~ 0.8 x Rz"),
 ("in","Es","Modulus elastis poros",207000,"MPa"),
 ("in","Eh","Modulus elastis naf",207000,"MPa"),
 ("in","ns","Poisson poros",0.3,"-"),
 ("in","nh","Poisson naf",0.3,"-"),
 ("in","mu","Koefisien gesek",0.12,"-","Baja-baja kering ~ 0.12; besi cor ~ 0.1"),
 ("in","Sy","Tegangan luluh naf",350,"MPa"),
 ("in","Sys","Tegangan luluh poros",450,"MPa"),
 ("in","Tq","Torsi yang harus ditransmisikan",1000,"N.m"),
 ("in","al","Koefisien muai naf",0.000012,"1/K"),
 ("in","cl","Celah perakitan untuk pemanasan",0.03,"mm"),
 ("sec","Tekanan kontak"),
 ("out","de","Interferensi efektif dl - 0.8 Rz/1000","={dl}-0.8*{Rz}/1000","mm"),
 ("out","kh","Kelenturan naf (D^2+d^2)/(D^2-d^2)+nu_h","=({D}^2+{d}^2)/({D}^2-{d}^2)+{nh}","-"),
 ("out","ksf","Kelenturan poros (d^2+di^2)/(d^2-di^2)-nu_s","=({d}^2+{di}^2)/({d}^2-{di}^2)-{ns}","-"),
 ("out","pc","Tekanan kontak p","={de}/({d}*({kh}/{Eh}+{ksf}/{Es}))","MPa"),
 ("sec","Kapasitas"),
 ("out","Tc","Torsi yang dapat ditransmisikan mu p pi d^2 L /2","={mu}*{pc}*PI()*{d}^2*{L}/2/1000","N.m"),
 ("out","Fa","Gaya aksial yang dapat ditahan mu p pi d L","={mu}*{pc}*PI()*{d}*{L}","N"),
 ("out","ss","Faktor keamanan slip Tc / Tq","={Tc}/{Tq}","-","Disarankan >= 1.5 - 2"),
 ("sec","Tegangan"),
 ("out","sh","Tegangan keliling di lubang naf p (D^2+d^2)/(D^2-d^2)","={pc}*({D}^2+{d}^2)/({D}^2-{d}^2)","MPa"),
 ("out","she","Tegangan setara Tresca naf 2 p D^2/(D^2-d^2)","=2*{pc}*{D}^2/({D}^2-{d}^2)","MPa"),
 ("out","SFh","Faktor keamanan naf Sy / sigma","={Sy}/{she}","-"),
 ("out","sse","Tegangan tekan poros p (d^2+di^2)/(d^2-di^2)","={pc}*({d}^2+{di}^2)/({d}^2-{di}^2)","MPa"),
 ("out","SFs","Faktor keamanan poros Sys / sigma","={Sys}/{sse}","-"),
 ("sec","Perakitan"),
 ("out","dT","Pemanasan naf (dl + celah) / (alpha d)","=({dl}+{cl})/({al}*{d})","K","Tambahan di atas suhu lingkungan"),
 ("out","ok","Status",'=IF(AND({ss}>=1.5,{SFh}>=1.2,{SFs}>=1.2),"AMAN","PERIKSA (slip, tegangan naf, atau poros)")',""),
], ["Teori Lame, bahan elastis, panjang sambungan cukup panjang. Konsentrasi tegangan di tepi naf & fretting tidak dicek.", "Gunakan toleransi ISO (mis. H7/s6, H7/u6) sesuai dl; kekasaran dikurangkan dari interferensi."])

# ================= Spline & pena =================
SPC = [("Tetap (tanpa gerak aksial)",80),("Bergeser tanpa beban",30),("Bergeser dengan beban",5)]
ws, a = sheet("Spline", "SAMBUNGAN SPLINE (sisi lurus / involut) - tekanan permukaan & geser", [
 ("sec","Data"),
 ("in","T","Torsi nominal",500,"N.m"),
 ("in","fc","Faktor servis",1.5,"-"),
 ("in","D","Diameter luar (mayor)",48,"mm"),
 ("in","d","Diameter dalam (minor / akar)",42,"mm"),
 ("in","z","Jumlah gigi spline",8,"-"),
 ("in","L","Panjang kontak (hub)",60,"mm"),
 ("in","bw","Lebar gigi spline",8,"mm","Sisi lurus: ~0.25 D"),
 ("in","Kl","Faktor pembagian beban antar gigi",0.75,"-","0.75 umum; 0.5 - 0.9 tergantung presisi"),
 ("in","cn","Kondisi kerja (dropdown)",SPC[0][0],"","Tabel di kanan (F4)"),
 ("in","Sy","Tegangan luluh poros",450,"MPa"),
 ("in","SF","Faktor keamanan",2,"-"),
 ("sec","Geometri efektif"),
 ("out","dm","Diameter rata-rata (D + d)/2","=({D}+{d})/2","mm"),
 ("out","h","Tinggi gigi efektif 0.4 (D - d)","=0.4*({D}-{d})","mm","Chamfer/radius diperhitungkan"),
 ("out","Td","Torsi rencana fc T","={fc}*{T}","N.m"),
 ("out","Ft","Gaya keliling pada diameter rata-rata","=2000*{Td}/{dm}","N"),
 ("sec","Tegangan"),
 ("out","pc","Tekanan permukaan Ft /(Kl z h L)","={Ft}/({Kl}*{z}*{h}*{L})","MPa"),
 ("out","ic","Baris kondisi","=MATCH({cn},$F$5:$F$7,0)","-"),
 ("out","pa","Tekanan izin","=INDEX($G$5:$G$7,{ic})","MPa"),
 ("out","ts","Geser gigi di akar Ft /(Kl z bw L)","={Ft}/({Kl}*{z}*{bw}*{L})","MPa"),
 ("out","tt","Geser puntir akar poros 16 Td /(pi d^3)","=16*{Td}*1000/(PI()*{d}^3)","MPa"),
 ("out","ta","Geser izin Sy / (2 SF)","={Sy}/(2*{SF})","MPa"),
 ("out","Lmin","Panjang kontak minimum untuk p izin","={Ft}/({Kl}*{z}*{h}*{pa})","mm"),
 ("out","ok","Status",'=IF(AND({pc}<={pa},{ts}<={ta},{tt}<={ta}),"AMAN","TIDAK AMAN - perpanjang L / tambah gigi / pilih spline lebih besar")',""),
], ["Metode pendekatan (Shigley/Niemann/DIN 5480). Spline involut mendistribusikan beban lebih merata daripada sisi lurus.", "Pengerasan permukaan, fretting, dan ketidaklurusan dapat menurunkan kapasitas; ikuti DIN 5480/ISO 4156 untuk final."])
ws.column_dimensions["F"].width = 30
put_table(ws, 4, 6, ["Kondisi","p izin (MPa)"], [list(x) for x in SPC])
dv = DataValidation(type="list", formula1="=$F$5:$F$7", allow_blank=False); ws.add_data_validation(dv); dv.add(a["cn"])

sheet("Pena", "PENA (cross pin / dowel / pena tirus) - sambungan poros-naf", [
 ("sec","Data"),
 ("in","T","Torsi",300,"N.m"),
 ("in","fc","Faktor servis",1.25,"-"),
 ("in","d","Diameter poros",40,"mm"),
 ("in","D","Diameter luar naf",70,"mm"),
 ("in","dp","Diameter pena",12,"mm","Pena tirus: pakai diameter rata-rata"),
 ("in","Sp","Luluh pena",350,"MPa"),
 ("in","Ss","Luluh poros",450,"MPa"),
 ("in","Sh","Luluh naf",250,"MPa"),
 ("in","SF","Faktor keamanan",2,"-"),
 ("sec","Gaya & tegangan"),
 ("out","Td","Torsi rencana fc T","={fc}*{T}","N.m"),
 ("out","F","Gaya pada pena F = 2 Td / d","=2000*{Td}/{d}","N"),
 ("out","tp","Geser pena (2 bidang) F /(2 pi dp^2/4)","={F}/(2*PI()*{dp}^2/4)","MPa"),
 ("out","tpa","Geser izin pena 0.577 Sp / SF","=0.577*{Sp}/{SF}","MPa"),
 ("out","ts","Tumpu pada poros F /(dp d)","={F}/({dp}*{d})","MPa"),
 ("out","tsa","Tumpu izin poros Ss / SF","={Ss}/{SF}","MPa"),
 ("out","t","Tebal dinding naf (D - d)/2","=({D}-{d})/2","mm"),
 ("out","th","Tumpu pada naf (F/2)/(dp t)","=({F}/2)/({dp}*{t})","MPa"),
 ("out","tha","Tumpu izin naf Sh / SF","={Sh}/{SF}","MPa"),
 ("out","Zn","Modulus penampang puntir netto pi d^3/16 - dp d^2/6","=PI()*{d}^3/16-{dp}*{d}^2/6","mm3"),
 ("out","tn","Geser puntir poros berlubang Td / Zn","={Td}*1000/{Zn}","MPa"),
 ("out","tna","Geser izin poros Ss / (2 SF)","={Ss}/(2*{SF})","MPa"),
 ("out","ok","Status",'=IF(AND({tp}<={tpa},{ts}<={tsa},{th}<={tha},{tn}<={tna}),"AMAN","TIDAK AMAN - perbesar pena / bahan")',""),
], ["Pena melintang menembus poros dan naf (cross pin). Pena tirus 1:50 perlu dipakai bersama diameter rata-rata.", "Konsentrasi tegangan di lubang poros dan fatigue tidak dicek. Untuk pasak/kunci lihat sheet Pasak."])

# ================= Las tumpul & fillet torsi =================
sheet("LasTumpul", "LAS TUMPUL (butt weld) - tarik/tekan, geser, momen", [
 ("sec","Data"),
 ("in","t","Tebal pelat (throat las penetrasi penuh)",10,"mm","Throat = tebal pelat tertipis"),
 ("in","l","Panjang las",150,"mm"),
 ("in","F","Gaya normal pada las (tarik +)",50000,"N"),
 ("in","V","Gaya geser pada las",10000,"N"),
 ("in","M","Momen lentur pada las (sumbu tegak lurus tebal)",3000000,"N.mm"),
 ("in","Sy","Tegangan luluh terlemah (pelat/elektroda)",250,"MPa"),
 ("in","ph","Faktor efisiensi sambungan",1,"-","1.0 inspeksi penuh; 0.85-0.9 sebagian; 0.7 tanpa inspeksi"),
 ("in","SF","Faktor keamanan",1.5,"-"),
 ("sec","Hasil"),
 ("out","A","Luas throat t l","={t}*{l}","mm2"),
 ("out","Z","Modulus penampang t l^2/6","={t}*{l}^2/6","mm3"),
 ("out","s1","Tegangan normal akibat F","={F}/{A}","MPa"),
 ("out","s2","Tegangan lentur akibat M","={M}/{Z}","MPa"),
 ("out","sg","Tegangan normal total (maks)","=ABS({s1})+ABS({s2})","MPa"),
 ("out","tg","Tegangan geser V/(t l)","={V}/{A}","MPa"),
 ("out","sv","Tegangan von Mises","=SQRT({sg}^2+3*{tg}^2)","MPa"),
 ("out","sa","Tegangan izin Sy phi / SF","={Sy}*{ph}/{SF}","MPa"),
 ("out","n","Faktor keamanan aktual","={Sy}*{ph}/{sv}","-"),
 ("out","ok","Status",'=IF({sv}<={sa},"AMAN","TIDAK AMAN - perbesar tebal/panjang las")',""),
], ["Las penetrasi penuh dengan kualitas inspeksi baik hampir sekuat logam induk; reinforcement dikikis bila beban fatigue.", "Konsentrasi tegangan di toe las dan fatigue tidak dicek. Tegangan izin AISC: tarik 0.6 Sy, geser 0.4 Sy."])

LP = ["Dua las sejajar (b, d)","Persegi empat sisi (b, d)"]
ws, a = sheet("LasTorsi", "LAS SUDUT BEBAN EKSENTRIS DALAM BIDANG (torsi + geser langsung)", [
 ("sec","Data"),
 ("in","pt","Pola las (dropdown)",LP[0],"","Tabel di kanan (F4)"),
 ("in","F","Beban geser F",8000,"N"),
 ("in","e","Eksentrisitas (jarak F ke titik berat las)",150,"mm"),
 ("in","b","Dimensi horizontal b",80,"mm"),
 ("in","d","Dimensi vertikal d",120,"mm"),
 ("in","h","Kaki las (leg)",6,"mm"),
 ("in","tp","Tebal pelat tertipis",12,"mm"),
 ("in","el","Elektroda (dropdown)",ELEK[1][0],"","Tabel di F11"),
 ("in","SF","Faktor keamanan",1,"-","0.30 Sut sudah memasukkan margin"),
 ("sec","Properti kelompok las (per satuan throat)"),
 ("out","ip","Indeks pola","=MATCH({pt},$F$5:$F$6,0)","-"),
 ("out","Aun","Panjang las total","=CHOOSE({ip},2*{d},2*({b}+{d}))","mm"),
 ("out","Ju","Momen inersia polar satuan Ju","=CHOOSE({ip},{d}*(3*{b}^2+{d}^2)/6,({b}+{d})^3/6)","mm3"),
 ("out","t","Throat t = 0.707 h","=0.707*{h}","mm"),
 ("out","A","Luas throat A = t x panjang","={t}*{Aun}","mm2"),
 ("out","J","J = t Ju","={t}*{Ju}","mm4"),
 ("out","M","Momen puntir M = F e","={F}*{e}","N.mm"),
 ("sec","Tegangan di titik terjauh"),
 ("out","ta1","Geser primer F/A","={F}/{A}","MPa"),
 ("out","rr","Jarak titik terjauh sqrt((b/2)^2+(d/2)^2)","=SQRT(({b}/2)^2+({d}/2)^2)","mm"),
 ("out","tx","Komponen horizontal M (d/2)/J","={M}*({d}/2)/{J}","MPa"),
 ("out","ty","Komponen vertikal F/A + M (b/2)/J","={ta1}+{M}*({b}/2)/{J}","MPa"),
 ("out","tr","Resultan sqrt(tx^2+ty^2)","=SQRT({tx}^2+{ty}^2)","MPa","Dengan arah momen & geser dianggap searah (konservatif)"),
 ("sec","Kekuatan"),
 ("out","ie","Baris elektroda","=MATCH({el},$F$12:$F$15,0)","-"),
 ("out","Sut","Kekuatan tarik elektroda","=INDEX($G$12:$G$15,{ie})","MPa"),
 ("out","tall","Geser izin 0.30 Sut / SF","=0.3*{Sut}/{SF}","MPa"),
 ("out","n","Rasio cadangan tegangan izin / resultan","={tall}/{tr}","-"),
 ("out","hreq","Kaki las minimum yang diperlukan","={h}*{tr}/{tall}","mm"),
 ("out","hmin","Kaki minimum AWS menurut tebal pelat","=IF({tp}<=6,3,IF({tp}<=12,5,IF({tp}<=19,6,8)))","mm"),
 ("out","ok","Status",'=IF(AND({tr}<={tall},{h}>={hmin}),"AMAN","TIDAK AMAN - perbesar kaki/dimensi las atau kurangi e")',""),
], ["Metode Shigley Tabel 9-1 (torsi dalam bidang), tanpa fatigue. Dua pola: dua las sejajar vertikal, dan segi empat tertutup.", "Untuk beban bending luar bidang dua las sejajar gunakan sheet Las."])
ws.column_dimensions["F"].width = 30
for c in "GH": ws.column_dimensions[c].width = 14
put_table(ws, 4, 6, ["Pola las"], [[x] for x in LP], editable=False)
put_table(ws, 11, 6, ["Elektroda","Sut (MPa)","Sy (MPa)"], [list(x) for x in ELEK])
dv = DataValidation(type="list", formula1="=$F$5:$F$6", allow_blank=False); ws.add_data_validation(dv); dv.add(a["pt"])
dv2 = DataValidation(type="list", formula1="=$F$12:$F$15", allow_blank=False); ws.add_data_validation(dv2); dv2.add(a["el"])

# ================= Bantalan lanjutan & pelumasan =================
VGT = [("VG 22",22,4.1),("VG 32",32,5.4),("VG 46",46,6.8),("VG 68",68,8.7),("VG 100",100,11.4),("VG 150",150,15.0),("VG 220",220,19.0)]
REL = [("90 %",1.0),("95 %",0.64),("96 %",0.55),("97 %",0.47),("98 %",0.37),("99 %",0.25)]
def nu_at(v40, v100, T):  # viskositas pada suhu T (Walther)
    y40 = f"LOG10(LOG10({v40}+0.7))"; y100 = f"LOG10(LOG10({v100}+0.7))"
    B = f"(({y40}-{y100})/(LOG10(373.15)-LOG10(313.15)))"
    return f"(10^(10^({y40}+{B}*(LOG10(313.15)-LOG10({T}+273.15))))-0.7)"

ws, a = sheet("BantalanLanjut", "BANTALAN GELINDING LANJUTAN - umur modifikasi ISO 281 (bola radial), viskositas, statis", [
 ("sec","Bantalan (katalog)"),
 ("in","d","Diameter dalam",50,"mm"),
 ("in","D","Diameter luar",110,"mm"),
 ("in","C","Beban dinamis C",61800,"N","Contoh 6310"),
 ("in","C0","Beban statis C0",38000,"N"),
 ("in","Pu","Beban batas lelah Pu",1600,"N"),
 ("sec","Beban & kondisi"),
 ("in","Fr","Beban radial",4000,"N"),
 ("in","Fa","Beban aksial",800,"N"),
 ("in","X","Faktor X",1,"-","Dari katalog (Fa/Fr <= e: X=1, Y=0)"),
 ("in","Y","Faktor Y",0,"-"),
 ("in","n","Putaran",1500,"rpm"),
 ("in","vg","Oli (dropdown ISO VG)",VGT[3][0],"","Tabel di kanan (F4)"),
 ("in","T","Suhu kerja bantalan",70,"C"),
 ("in","ec","Faktor kontaminasi",0.6,"-","1.0 sangat bersih; 0.5-0.6 normal; 0.2-0.3 kotor"),
 ("in","rl","Keandalan (dropdown)","90 %","","Tabel di F14"),
 ("in","Lreq","Umur diminta",20000,"jam"),
 ("in","dnl","Batas n x dm (grease/oli)",500000,"mm/min","Dari katalog bantalan"),
 ("sec","Viskositas"),
 ("out","dm","Diameter rata-rata (d + D)/2","=({d}+{D})/2","mm"),
 ("out","iv","Baris oli","=MATCH({vg},$F$5:$F$11,0)","-"),
 ("out","nu","Viskositas oli pada T (Walther)","="+nu_at("INDEX($G$5:$G$11,{iv})","INDEX($H$5:$H$11,{iv})","{T}"),"mm2/s"),
 ("out","nu1","Viskositas minimum nu1","=IF({n}<1000,45000*{n}^(-0.83)*{dm}^(-0.5),4500*{n}^(-0.5)*{dm}^(-0.5))","mm2/s"),
 ("out","ka","Rasio viskositas kappa = nu / nu1","={nu}/{nu1}","-","Disarankan >= 1; ideal 1.5 - 4"),
 ("sec","Umur"),
 ("out","P","Beban ekuivalen X Fr + Y Fa","={X}*{Fr}+{Y}*{Fa}","N"),
 ("out","L10","Umur dasar L10","=({C}/{P})^3","juta putaran"),
 ("out","L10h","Umur dasar L10h","={L10}*1000000/(60*{n})","jam"),
 ("out","a1","Faktor keandalan a1","=VLOOKUP({rl},$F$14:$G$19,2,FALSE)","-"),
 ("out","kk","kappa dipakai (dibatasi 0.5 - 4)","=MIN(4,MAX(0.5,{ka}))","-"),
 ("out","bs","Basis (2.5671 - 2.2649/kappa^0.054381)^0.83","=MAX(0,(2.5671-2.2649/{kk}^0.054381))^0.83","-"),
 ("out","aI","Faktor aISO","=IF(1-{bs}*({ec}*{Pu}/{P})^(1/3)>0,MIN(50,0.1*(1-{bs}*({ec}*{Pu}/{P})^(1/3))^(-9.3)),50)","-","Perkiraan; verifikasi dengan kalkulator pabrik"),
 ("out","Lnm","Umur modifikasi a1 aISO L10","={a1}*{aI}*{L10}","juta putaran"),
 ("out","Lnmh","Umur modifikasi","={Lnm}*1000000/(60*{n})","jam"),
 ("sec","Statis & kecepatan"),
 ("out","P0","Beban statis ekuivalen max(Fr; 0.6 Fr + 0.5 Fa)","=MAX({Fr},0.6*{Fr}+0.5*{Fa})","N"),
 ("out","s0","Faktor keamanan statis C0 / P0","={C0}/{P0}","-","Disarankan >= 1.5 - 2"),
 ("out","dn","n x dm","={n}*{dm}","mm/min"),
 ("out","ok","Status",'=IF(AND({Lnmh}>={Lreq},{ka}>=1,{s0}>=1.5,{dn}<={dnl}),"AMAN","PERIKSA (umur, kappa < 1, statis, atau kecepatan)")',""),
], ["aISO memakai persamaan ISO 281 untuk bantalan bola radial (perkiraan). Bantalan rol memakai koefisien lain; kappa < 0.5 tidak valid.", "Beban ekuivalen X/Y dan e diambil dari katalog bantalan; bantalan tirus & aksial perlu rumus tambahan."])
ws.column_dimensions["F"].width = 28
for c in "GHI": ws.column_dimensions[c].width = 13
put_table(ws, 4, 6, ["ISO VG","nu 40 C (mm2/s)","nu 100 C (mm2/s)"], [list(x) for x in VGT])
put_table(ws, 13, 6, ["Keandalan","a1"], [list(x) for x in REL])
dv = DataValidation(type="list", formula1="=$F$5:$F$11", allow_blank=False); ws.add_data_validation(dv); dv.add(a["vg"])
dv2 = DataValidation(type="list", formula1="=$F$14:$F$19", allow_blank=False); ws.add_data_validation(dv2); dv2.add(a["rl"])

KT = [("Bola alur dalam / sudut",10),("Rol silinder",5),("Rol tirus / aksial",1)]
ws, a = sheet("Pelumasan", "PELUMASAN BANTALAN - interval gemuk, pilih ISO VG, aliran oli", [
 ("sec","Data bantalan"),
 ("in","d","Diameter dalam",50,"mm"),
 ("in","D","Diameter luar",110,"mm"),
 ("in","B","Lebar bantalan",27,"mm"),
 ("in","Fr","Beban radial",4000,"N"),
 ("in","n","Putaran",1500,"rpm"),
 ("in","T","Suhu kerja",70,"C"),
 ("in","ty","Tipe bantalan (dropdown)",KT[0][0],"","Tabel di F14"),
 ("sec","Gemuk (grease)"),
 ("out","it","Baris tipe","=MATCH({ty},$F$14:$F$16,0)","-"),
 ("out","Kt","Faktor tipe K","=INDEX($G$14:$G$16,{it})","-","Perkiraan - cek dengan pabrik gemuk"),
 ("out","tf0","Interval pelumasan ulang pada <= 70 C","=MAX(0,{Kt}*(14000000/({n}*SQRT({d}))-4*{d}))","jam"),
 ("out","tf","Interval pada suhu kerja (setengah tiap +15 C di atas 70)","={tf0}*IF({T}>70,0.5^(({T}-70)/15),1)","jam"),
 ("out","G","Jumlah gemuk tiap pengisian 0.005 D B","=0.005*{D}*{B}","g"),
 ("sec","Oli (pilih ISO VG)"),
 ("in","kt","Target kappa",1.5,"-","1.0 minimum; 1.5-2 baik"),
 ("out","dm","Diameter rata-rata","=({d}+{D})/2","mm"),
 ("out","nu1","Viskositas minimum nu1","=IF({n}<1000,45000*{n}^(-0.83)*{dm}^(-0.5),4500*{n}^(-0.5)*{dm}^(-0.5))","mm2/s"),
 ("out","vgr","Rekomendasi ISO VG terkecil yang memenuhi target kappa",'=IFERROR(INDEX($F$5:$F$11,MATCH(1,$J$5:$J$11,0)),"naikkan VG / turunkan suhu")',""),
 ("sec","Pendinginan oli sirkulasi"),
 ("in","mu","Koefisien gesek bantalan",0.0015,"-","Bola alur dalam ~0.0015; rol silinder ~0.0011"),
 ("in","dT","Kenaikan suhu oli yang diizinkan",10,"K"),
 ("in","rho","Massa jenis oli",870,"kg/m3"),
 ("in","cp","Kalor jenis oli",2000,"J/kg.K"),
 ("out","M","Torsi gesek 0.5 mu P d","=0.5*{mu}*{Fr}*{d}/1000","N.m"),
 ("out","Pl","Daya gesek M w","={M}*2*PI()*{n}/60","W"),
 ("out","Q","Aliran oli diperlukan P /(rho cp dT)","={Pl}/({rho}*{cp}*{dT})*1000*60","L/min","Hanya mengangkut panas gesek; tambah untuk panas luar"),
], ["Interval gemuk: rumus SKF (perkiraan). Verifikasi dengan data pembuat gemuk, suhu, dan kondisi lingkungan.", "Tabel VG di kanan menghitung viskositas pada suhu kerja dengan persamaan Walther dari dua titik (40 dan 100 C)."])
ws.column_dimensions["F"].width = 28
for c in "GHIJ": ws.column_dimensions[c].width = 14
rows = []
for k, (nm, v40, v100) in enumerate(VGT):
    r = 5 + k
    rows.append([nm, v40, v100, "="+nu_at(f"G{r}", f"H{r}", a["T"]), f"=I{r}/{a['nu1']}", f"=IF(J{r}>={a['kt']},1,0)"])
# kolom: F nama, G v40, H v100, I nu_T, J kappa, K ok -> pakai J untuk ok? atur ulang
rows = []
for k, (nm, v40, v100) in enumerate(VGT):
    r = 5 + k
    rows.append([nm, v40, v100, "="+nu_at(f"G{r}", f"H{r}", a["T"]), f"=I{r}/{a['nu1']}"])
put_table(ws, 4, 6, ["ISO VG","nu 40 C","nu 100 C","nu pada T (mm2/s)","kappa"], rows)
# kolom ok (1/0) di J? -> kappa ada di J; tambahkan K sebagai penanda, rekomendasi merujuk K
ws["K4"] = "OK (1/0)"; ws["K4"].font = Font(bold=True, color="FFFFFF"); ws["K4"].fill = HEAD_FILL; ws["K4"].border = BOX
for k in range(len(VGT)):
    r = 5 + k
    ws[f"K{r}"] = f"=IF(J{r}>={a['kt']},1,0)"; ws[f"K{r}"].fill = OUT_FILL; ws[f"K{r}"].border = BOX
ws[a["vgr"]] = ws[a["vgr"]].value.replace("$J$5:$J$11","$K$5:$K$11")
put_table(ws, 13, 6, ["Tipe bantalan","K (SKF)"], [list(x) for x in KT])
dv = DataValidation(type="list", formula1="=$F$14:$F$16", allow_blank=False); ws.add_data_validation(dv); dv.add(a["ty"])

# ================= Getaran & bejana tekan =================
sheet("Getaran", "GETARAN - sistem 1 DOF: frekuensi alami, resonansi, transmisibilitas, isolator", [
 ("sec","Sistem"),
 ("in","m","Massa",500,"kg"),
 ("in","k","Kekakuan total isolator/pegas",2000,"N/mm"),
 ("in","ze","Rasio redaman zeta",0.05,"-","Karet ~0.05-0.1; pegas baja ~0.005; peredam ~0.2-0.7"),
 ("sec","Eksitasi"),
 ("in","n","Putaran/frekuensi eksitasi",1500,"rpm"),
 ("in","U","Ketidakseimbangan U = m_u x e",5000,"g.mm","Dari balancing; 0 bila tidak ada"),
 ("in","Fa","Gaya eksitasi harmonik tambahan",0,"N"),
 ("sec","Frekuensi alami"),
 ("out","wn","Frekuensi alami sqrt(k/m)","=SQRT({k}*1000/{m})","rad/s"),
 ("out","fn","Frekuensi alami","={wn}/(2*PI())","Hz"),
 ("out","nn","Putaran kritis/resonansi","={wn}*60/(2*PI())","rpm"),
 ("out","dst","Defleksi statis m g / k","={m}*9.81/({k}*1000)*1000","mm"),
 ("out","wd","Frekuensi alami teredam","={wn}*SQRT(MAX(0,1-{ze}^2))","rad/s"),
 ("out","ld","Dekremen logaritmik 2 pi zeta / sqrt(1-zeta^2)","=2*PI()*{ze}/SQRT(1-{ze}^2)","-"),
 ("sec","Respons terhadap eksitasi"),
 ("out","w","Frekuensi eksitasi","=2*PI()*{n}/60","rad/s"),
 ("out","r","Rasio frekuensi r = w / wn","={w}/{wn}","-","Hindari 0.7 - 1.4"),
 ("out","F0","Amplitudo gaya eksitasi U w^2 + Fa","={U}/1000000*{w}^2+{Fa}","N"),
 ("out","Dd","Faktor magnifikasi 1/sqrt((1-r^2)^2+(2 zeta r)^2)","=1/SQRT((1-{r}^2)^2+(2*{ze}*{r})^2)","-"),
 ("out","X","Amplitudo getaran F0/k x faktor","={F0}/({k}*1000)*{Dd}*1000","mm"),
 ("out","Tr","Transmisibilitas sqrt(1+(2 zeta r)^2) x faktor","=SQRT(1+(2*{ze}*{r})^2)*{Dd}","-"),
 ("out","Ft","Gaya yang diteruskan ke pondasi","={Tr}*{F0}","N"),
 ("out","iso","Efisiensi isolasi","=MAX(0,1-{Tr})","-"),
 ("sec","Perancangan isolator (target)"),
 ("in","tg","Target efisiensi isolasi",0.8,"-","0.8 - 0.95 umum"),
 ("out","rq","Rasio frekuensi diperlukan sqrt(1 + 1/T)  (tak teredam)","=SQRT(1+1/(1-{tg}))","-"),
 ("out","fq","Frekuensi alami maksimum","={n}/60/{rq}","Hz"),
 ("out","kq","Kekakuan maksimum m (2 pi fn)^2","={m}*(2*PI()*{fq})^2/1000","N/mm"),
 ("out","dq","Defleksi statis minimum","={m}*9.81/({kq}*1000)*1000","mm"),
 ("out","okr","Status resonansi",'=IF(OR({r}<0.7,{r}>1.4),"AMAN","DEKAT RESONANSI")',""),
 ("out","oki","Status isolasi",'=IF({iso}>={tg},"Target isolasi tercapai","Belum mencapai target - turunkan k")',""),
], ["Model 1 DOF: massa-pegas-peredam, eksitasi harmonik; getaran lentur/torsi multi-DOF tidak termasuk.", "Untuk poros lihat 'PorosLuwes' (kecepatan kritis). Pakai kekakuan efektif (seri/paralel) bila isolator banyak."])

HEADS = ["Elips 2:1","Setengah bola","Torispherical (L = D)"]
MATV = [("SA-516 Gr 70 (baja karbon)",138),("SA-285 Gr C",108),("SA-240 304 (stainless)",138),("SA-106 Gr B (pipa)",118)]
ws, a = sheet("BejanaTekan", "BEJANA TEKAN & TANGKI - tebal shell/head (ASME VIII Div.1), MAWP, tangki atmosferik (API 650)", [
 ("sec","Bejana tekan - data"),
 ("in","P","Tekanan desain",1.5,"MPa"),
 ("in","D","Diameter dalam",1200,"mm"),
 ("in","Lt","Panjang tangent-tangent",3000,"mm"),
 ("in","mt","Bahan (dropdown)",MATV[0][0],"","Tabel di kanan (F4); S pada suhu desain"),
 ("in","hd","Tipe head (dropdown)",HEADS[0],"","Tabel di F12"),
 ("in","E","Efisiensi sambungan las",0.85,"-","1.0 RT penuh; 0.85 spot RT; 0.70 tanpa RT"),
 ("in","CA","Corrosion allowance",3,"mm"),
 ("in","ta","Tebal pelat terpasang (shell dan head)",12,"mm"),
 ("sec","Tebal minimum"),
 ("out","im","Baris bahan","=MATCH({mt},$F$5:$F$8,0)","-"),
 ("out","S","Tegangan izin S","=INDEX($G$5:$G$8,{im})","MPa"),
 ("out","ih","Indeks head","=MATCH({hd},$F$13:$F$15,0)","-"),
 ("out","R","Radius dalam","={D}/2","mm"),
 ("out","tc","Shell - tegangan keliling P R /(S E - 0.6 P)","={P}*{R}/({S}*{E}-0.6*{P})","mm"),
 ("out","tl","Shell - tegangan memanjang P R /(2 S E + 0.4 P)","={P}*{R}/(2*{S}*{E}+0.4*{P})","mm"),
 ("out","ts","Tebal shell diperlukan max + CA","=MAX({tc},{tl})+{CA}","mm"),
 ("out","th","Tebal head diperlukan + CA","=CHOOSE({ih},{P}*{D}/(2*{S}*{E}-0.2*{P}),{P}*{R}/(2*{S}*{E}-0.2*{P}),0.885*{P}*{D}/({S}*{E}-0.1*{P}))+{CA}","mm"),
 ("out","thin","Pelat tipis berlaku (t <= R/2, P <= 0.385 S E)",'=IF(AND({ta}-{CA}<={R}/2,{P}<=0.385*{S}*{E}),"OK","DI LUAR BATAS - pakai persamaan tebal")',""),
 ("sec","MAWP & uji"),
 ("out","tn","Tebal bersih (terpasang - CA)","={ta}-{CA}","mm"),
 ("out","Ps","MAWP shell S E t /(R + 0.6 t)","={S}*{E}*{tn}/({R}+0.6*{tn})","MPa"),
 ("out","Ph","MAWP head","=CHOOSE({ih},2*{S}*{E}*{tn}/({D}+0.2*{tn}),2*{S}*{E}*{tn}/({R}+0.2*{tn}),{S}*{E}*{tn}/(0.885*{D}+0.1*{tn}))","MPa"),
 ("out","Pm","MAWP bejana (min)","=MIN({Ps},{Ph})","MPa"),
 ("out","Pt","Tekanan uji hidrostatik 1.3 MAWP","=1.3*{Pm}","MPa","Tanpa koreksi suhu"),
 ("out","V","Volume dalam (shell + 2 head)","=(PI()*{D}^2/4*{Lt}+2*CHOOSE({ih},PI()*{D}^3/24,PI()*{D}^3/12,0.0809*{D}^3))/1000000","L"),
 ("out","okv","Status bejana",'=IF(AND({ta}>={ts},{ta}>={th}),"AMAN","TEBAL KURANG - naikkan tebal pelat")',""),
 ("sec","Tangki atmosferik silinder tegak (API 650, metode 1-foot)"),
 ("in","Dk","Diameter tangki",10,"m"),
 ("in","Hk","Tinggi cairan",12,"m"),
 ("in","G","Berat jenis cairan",1,"-"),
 ("in","Sd","Tegangan desain Sd",160,"MPa","A36 160; A283C 137"),
 ("in","St","Tegangan uji hidrotest St",171,"MPa","A36 171; A283C 154"),
 ("in","CAk","Corrosion allowance tangki",1.5,"mm"),
 ("out","td","Tebal course dasar desain 4.9 D (H-0.3) G / Sd + CA","=4.9*{Dk}*({Hk}-0.3)*{G}/{Sd}+{CAk}","mm"),
 ("out","tt","Tebal course dasar uji 4.9 D (H-0.3)/St","=4.9*{Dk}*({Hk}-0.3)/{St}","mm"),
 ("out","tmn","Tebal nominal minimum API 650","=IF({Dk}<15,5,IF({Dk}<36,6,IF({Dk}<60,8,10)))","mm"),
 ("out","tg","Tebal course dasar dipakai","=MAX({td},{tt},{tmn})","mm"),
 ("out","Vk","Volume tangki","=PI()*{Dk}^2/4*{Hk}","m3"),
], ["Bejana: persamaan UG-27 / UG-32 / UG-37 (pelat tipis). Nozzle, penguat bukaan, beban angin/gempa, dan tumpuan belum termasuk.", "Tegangan izin S dari tabel adalah nilai tipikal pada suhu sedang; ambil dari ASME II-D untuk suhu desain Anda."])
ws.column_dimensions["F"].width = 32
put_table(ws, 4, 6, ["Bahan","S (MPa)"], [list(x) for x in MATV])
put_table(ws, 12, 6, ["Tipe head"], [[x] for x in HEADS], editable=False)
dv = DataValidation(type="list", formula1="=$F$5:$F$8", allow_blank=False); ws.add_data_validation(dv); dv.add(a["mt"])
dv2 = DataValidation(type="list", formula1="=$F$13:$F$15", allow_blank=False); ws.add_data_validation(dv2); dv2.add(a["hd"])

# ================= Poros transmisi (fatigue) & roda gigi multi-tahap =================
SURF = [("Dimesin / ditarik dingin",4.51,-0.265),("Digerinda",1.58,-0.085),("Canai panas",57.7,-0.718),("Tempa",272,-0.995)]
RELI = [("50 %",1.0),("90 %",0.897),("95 %",0.868),("99 %",0.814),("99.9 %",0.753)]
ws, a = sheet("PorosTransmisi", "POROS TRANSMISI - fatigue DE-Goodman (poros berputar, lentur bolak-balik + puntir tetap)", [
 ("sec","Beban transmisi"),
 ("in","P","Daya",7.5,"kW"),
 ("in","n","Putaran",500,"rpm"),
 ("in","dg","Diameter jarak bagi roda gigi",200,"mm"),
 ("in","an","Sudut tekan",20,"deg"),
 ("in","L","Jarak antar bantalan",400,"mm"),
 ("in","xa","Posisi roda gigi dari bantalan kiri",150,"mm"),
 ("sec","Bahan & permukaan"),
 ("in","Sut","Kekuatan tarik",600,"MPa"),
 ("in","Sy","Kekuatan luluh",420,"MPa"),
 ("in","sf","Permukaan (dropdown)",SURF[0][0],"","Tabel di F4"),
 ("in","rl","Keandalan (dropdown)","99 %","","Tabel di F13"),
 ("in","kc","Faktor beban kc",1,"-","1 untuk lentur/kombinasi"),
 ("in","kd","Faktor suhu kd",1,"-"),
 ("in","Kf","Faktor konsentrasi lentur Kf (alur pasak)",2,"-","~2.0 - 2.2 untuk keyseat"),
 ("in","Kfs","Faktor konsentrasi puntir Kfs",1.6,"-","~1.6 - 3"),
 ("in","nt","Faktor keamanan target",2,"-"),
 ("in","dt","Diameter percobaan",35,"mm","Iterasi: ubah hingga d perlu <= dt"),
 ("sec","Gaya & momen"),
 ("out","T","Torsi T = 9549 P / n","=9549*{P}/{n}","N.m"),
 ("out","Ft","Gaya tangensial 2000 T / dg","=2000*{T}/{dg}","N"),
 ("out","Fr","Gaya radial Ft tan an","={Ft}*TAN(RADIANS({an}))","N"),
 ("out","R","Gaya resultan","=SQRT({Ft}^2+{Fr}^2)","N"),
 ("out","M","Momen lentur di roda gigi R a (L-a)/L","={R}*{xa}*({L}-{xa})/{L}/1000","N.m"),
 ("sec","Batas lelah (Marin)"),
 ("out","is","Baris permukaan","=MATCH({sf},$F$5:$F$8,0)","-"),
 ("out","ka","ka = a Sut^b","=INDEX($G$5:$G$8,{is})*{Sut}^INDEX($H$5:$H$8,{is})","-"),
 ("out","kb","kb (ukuran)","=IF({dt}<=51,1.24*{dt}^(-0.107),1.51*{dt}^(-0.157))","-"),
 ("out","ir","Baris keandalan","=MATCH({rl},$F$14:$F$18,0)","-"),
 ("out","ke","ke (keandalan)","=INDEX($G$14:$G$18,{ir})","-"),
 ("out","Sep","Se' = 0.5 Sut (maks 700)","=IF({Sut}<=1400,0.5*{Sut},700)","MPa"),
 ("out","Se","Se = ka kb kc kd ke Se'","={ka}*{kb}*{kc}*{kd}*{ke}*{Sep}","MPa"),
 ("sec","Hasil"),
 ("out","ib","1/n_f pada dt (DE-Goodman)","=16/(PI()*{dt}^3)*(2*{Kf}*{M}*1000/{Se}+SQRT(3)*{Kfs}*{T}*1000/{Sut})","-"),
 ("out","nf","Faktor keamanan fatigue","=1/{ib}","-"),
 ("out","dr","Diameter perlu untuk n target","=((16*{nt}/PI())*(2*{Kf}*{M}*1000/{Se}+SQRT(3)*{Kfs}*{T}*1000/{Sut}))^(1/3)","mm","Se dihitung dari dt; ulangi bila dt jauh dari d perlu"),
 ("out","sv","Tegangan von Mises statis maks","=16/(PI()*{dt}^3)*SQRT(4*({Kf}*{M}*1000)^2+3*({Kfs}*{T}*1000)^2)","MPa"),
 ("out","ny","Faktor keamanan luluh","={Sy}/{sv}","-"),
 ("out","ok","Status",'=IF(AND({nf}>={nt},{ny}>={nt},{dt}>={dr}),"AMAN","PERIKSA (perbesar dt atau turunkan beban)")',""),
], ["Poros berputar dengan satu roda gigi di antara dua bantalan (tumpuan sederhana); torsi diasumsikan konstan. Defleksi dan kecepatan kritis dicek di sheet lain.", "Metode Shigley (DE-Goodman). Poros dengan banyak roda gigi: hitung momen terbesar sendiri lalu isi dengan mengubah posisi/diameter."])
ws.column_dimensions["F"].width = 30
for c in "GH": ws.column_dimensions[c].width = 12
put_table(ws, 4, 6, ["Permukaan","a (MPa)","b"], [list(x) for x in SURF])
put_table(ws, 13, 6, ["Keandalan","ke"], [list(x) for x in RELI])
dv = DataValidation(type="list", formula1="=$F$5:$F$8", allow_blank=False); ws.add_data_validation(dv); dv.add(a["sf"])
dv2 = DataValidation(type="list", formula1="=$F$14:$F$18", allow_blank=False); ws.add_data_validation(dv2); dv2.add(a["rl"])

rows = [("sec","Data masuk"),
 ("in","P","Daya masuk",7.5,"kW"),
 ("in","nin","Putaran masuk",1450,"rpm"),
 ("in","N","Jumlah tahap (1 - 4)",3,"-"),
 ("in","it","Rasio total target",30,"-"),
 ("in","eta","Efisiensi per tahap",0.97,"-","0.96-0.98 gigi lurus/miring"),
 ("in","zref","Gigi pinion acuan",20,"-"),
 ("out","Tin","Torsi masuk","=9549*{P}/{nin}","N.m"),
 ("out","is","Rasio per tahap (sama) = i^(1/N)","={it}^(1/{N})","-","Saran awal pembagian merata"),
 ("out","zs","Saran gigi besar z2 = round(z1 is)","=ROUND({zref}*{is},0)","-"),
]
stages = [(20,62,2.5),(20,62,3.5),(20,62,5.0),(20,62,6.0)]
for k,(z1,z2,m) in enumerate(stages,1):
    rows += [("sec",f"Tahap {k}"),
      ("in",f"z1_{k}","Gigi pinion",z1,"-"),
      ("in",f"z2_{k}","Gigi roda besar",z2,"-"),
      ("in",f"m_{k}","Modul",m,"mm"),
      ("out",f"i_{k}","Rasio",f"=IF({k}<={{N}},{{z2_{k}}}/{{z1_{k}}},1)","-"),
      ("out",f"n_{k}","Putaran keluar", f"={{nin}}" + "".join(f"/{{i_{j}}}" for j in range(1,k+1)),"rpm"),
      ("out",f"T_{k}","Torsi keluar", f"={{Tin}}" + "".join(f"*{{i_{j}}}" for j in range(1,k+1)) + f"*{{eta}}^MIN({k},{{N}})","N.m"),
      ("out",f"a_{k}","Jarak sumbu",f"=IF({k}<={{N}},{{m_{k}}}*({{z1_{k}}}+{{z2_{k}}})/2,0)","mm"),
      ("out",f"c_{k}","Pemeriksaan",f'=IF({k}>{{N}},"tidak aktif",IF(AND({{z1_{k}}}>=17,{{i_{k}}}<=8),"OK","z1 < 17 atau rasio > 8"))',"")]
rows += [("sec","Total"),
 ("out","itot","Rasio total aktual","="+"*".join(f"{{i_{k}}}" for k in range(1,5)),"-"),
 ("out","err","Selisih dari target","=({itot}-{it})/{it}*100","%"),
 ("out","nout","Putaran keluar","={nin}/{itot}","rpm"),
 ("out","etat","Efisiensi total","={eta}^{N}","-"),
 ("out","Pout","Daya keluar","={P}*{etat}","kW"),
 ("out","Tout","Torsi keluar","=9549*{Pout}/{nout}","N.m"),
 ("out","ok","Status",'=IF(AND(ABS({err})<=5,IF({N}>=1,{c_1}="OK",TRUE),IF({N}>=2,{c_2}="OK",TRUE),IF({N}>=3,{c_3}="OK",TRUE),IF({N}>=4,{c_4}="OK",TRUE)),"OK","PERIKSA rasio / gigi tiap tahap")',"")]
sheet("GearTrain", "SISTEM RODA GIGI MULTI-TAHAP (reducer) - rasio, putaran, torsi, efisiensi", rows,
  ["Isi jumlah tahap N; tahap di atas N diabaikan. Pembagian rasio antar tahap bebas diatur; pembagian merata (i^(1/N)) cocok sebagai titik awal.", "Kekuatan tiap tahap dihitung di sheet RodaGigi/GigiMiring dengan torsi yang tertera di sini."])

# ================= Pegas majemuk & baut dinamis =================
sheet("PegasMajemuk", "PEGAS ULIR MAJEMUK (dua pegas konsentris)", [
 ("sec","Data umum"),
 ("in","F","Gaya total kerja",1200,"N"),
 ("in","G","Modulus geser",79300,"MPa"),
 ("in","Ssy","Tegangan geser izin",700,"MPa","Tanpa prasetel ~ 0.45 Sut; prasetel lebih tinggi"),
 ("in","ec","Lilitan mati ujung (total)",2,"-","Ujung rata-digerinda: 2"),
 ("sec","Pegas luar"),
 ("in","d1","Diameter kawat",6,"mm"),
 ("in","D1","Diameter rata-rata",40,"mm"),
 ("in","N1","Lilitan aktif",6,"-"),
 ("in","L1","Panjang bebas",100,"mm"),
 ("sec","Pegas dalam"),
 ("in","d2","Diameter kawat",4,"mm"),
 ("in","D2","Diameter rata-rata",26,"mm"),
 ("in","N2","Lilitan aktif",8,"-"),
 ("in","L2","Panjang bebas",95,"mm","Lebih pendek dari luar -> aktif belakangan"),
 ("sec","Kekakuan & pembagian beban"),
 ("out","k1","Kekakuan luar k1 = G d^4/(8 D^3 N)","={G}*{d1}^4/(8*{D1}^3*{N1})","N/mm"),
 ("out","k2","Kekakuan dalam k2","={G}*{d2}^4/(8*{D2}^3*{N2})","N/mm"),
 ("out","dl","Selisih panjang bebas Delta = L1 - L2","=MAX(0,{L1}-{L2})","mm"),
 ("out","y","Defleksi bersama y","=IF(({F}/{k1})>{dl},({F}+{k2}*{dl})/({k1}+{k2}),{F}/{k1})","mm"),
 ("out","F1","Gaya pada pegas luar","={k1}*{y}","N"),
 ("out","F2","Gaya pada pegas dalam","={k2}*MAX(0,{y}-{dl})","N"),
 ("out","ke","Kekakuan efektif F / y","={F}/{y}","N/mm"),
 ("sec","Tegangan"),
 ("out","C1","Indeks luar D1/d1","={D1}/{d1}","-"),
 ("out","C2","Indeks dalam D2/d2","={D2}/{d2}","-"),
 ("out","K1","Faktor Wahl luar","=(4*{C1}-1)/(4*{C1}-4)+0.615/{C1}","-"),
 ("out","K2","Faktor Wahl dalam","=(4*{C2}-1)/(4*{C2}-4)+0.615/{C2}","-"),
 ("out","t1","Tegangan geser luar","={K1}*8*{F1}*{D1}/(PI()*{d1}^3)","MPa"),
 ("out","t2","Tegangan geser dalam","={K2}*8*{F2}*{D2}/(PI()*{d2}^3)","MPa"),
 ("out","SF1","Faktor keamanan luar","={Ssy}/{t1}","-"),
 ("out","SF2","Faktor keamanan dalam","=IF({t2}>0,{Ssy}/{t2},\"-\")","-"),
 ("sec","Geometri"),
 ("out","cl","Celah radial antar pegas","=(({D1}-{d1})-({D2}+{d2}))/2","mm","Minimum ~ 1 - 2 mm"),
 ("out","H1","Tinggi blok luar (N + ec) d","=({N1}+{ec})*{d1}","mm"),
 ("out","H2","Tinggi blok dalam","=({N2}+{ec})*{d2}","mm"),
 ("out","m1","Defleksi sisa sampai blok luar","={L1}-{H1}-{y}","mm","Disarankan > 10 % langkah"),
 ("out","m2","Defleksi sisa sampai blok dalam","={L2}-{H2}-MAX(0,{y}-{dl})","mm"),
 ("out","ok","Status",'=IF(AND({SF1}>=1,IF({F2}>0,{SF2}>=1,TRUE),{cl}>=1,{m1}>0,{m2}>0),"AMAN","PERIKSA (tegangan, celah, atau blok)")',""),
], ["Lilitan pegas dalam dan luar dibuat berlawanan arah agar tidak saling mengunci. Pegas dalam harus berpusat pada luar (pemandu).", "Fatigue dan surge tidak dicek; indeks pegas disarankan 4 - 12 dan C luar dan dalam sebaiknya mendekati sama."])

GR = [("ISO 8.8",600,660,830,129),("ISO 9.8",650,720,900,140),("ISO 10.9",830,940,1040,162),("ISO 12.9",970,1100,1220,190)]
ws, a = sheet("BautDinamis", "SAMBUNGAN BAUT BEBAN DINAMIS - kekakuan, preload, fatigue Goodman (Shigley)", [
 ("sec","Baut"),
 ("in","gr","Kelas baut (dropdown)",GR[0][0],"","Tabel di kanan (F4)"),
 ("in","d","Diameter nominal",12,"mm"),
 ("in","p","Pitch",1.75,"mm"),
 ("in","l","Tebal total yang dijepit (grip)",30,"mm"),
 ("in","ld","Panjang bagian tak berulir dalam grip",10,"mm"),
 ("in","Eb","Modulus elastis baut",207000,"MPa"),
 ("in","Em","Modulus elastis bahan yang dijepit",207000,"MPa"),
 ("in","fi","Preload sebagai fraksi dari Sp At",0.75,"-","Dapat dibongkar 0.75; permanen 0.9"),
 ("in","K","Koefisien torsi (nut factor)",0.2,"-"),
 ("sec","Beban per baut"),
 ("in","Pmax","Beban eksternal maksimum",6000,"N"),
 ("in","Pmin","Beban eksternal minimum",0,"N"),
 ("sec","Properti"),
 ("out","ig","Baris kelas","=MATCH({gr},$F$5:$F$8,0)","-"),
 ("out","Sp","Proof strength Sp","=INDEX($G$5:$G$8,{ig})","MPa"),
 ("out","Sy","Luluh Sy","=INDEX($H$5:$H$8,{ig})","MPa"),
 ("out","Sut","Tarik Sut","=INDEX($I$5:$I$8,{ig})","MPa"),
 ("out","Se","Batas lelah baut Se","=INDEX($J$5:$J$8,{ig})","MPa","Ulir digulung (rolled)"),
 ("out","At","Luas tegangan tarik At","=PI()/4*({d}-0.9382*{p})^2","mm2"),
 ("out","Ad","Luas batang tak berulir","=PI()/4*{d}^2","mm2"),
 ("sec","Kekakuan"),
 ("out","lt","Panjang berulir dalam grip","={l}-{ld}","mm"),
 ("out","kb","Kekakuan baut Ad At E /(Ad lt + At ld)","={Ad}*{At}*{Eb}/({Ad}*{lt}+{At}*{ld})","N/mm"),
 ("out","km","Kekakuan bahan dijepit (kerucut 30 deg)","=0.5774*PI()*{Em}*{d}/(2*LN(5*(0.5774*{l}+0.5*{d})/(0.5774*{l}+2.5*{d})))","N/mm"),
 ("out","Cj","Konstanta sambungan C = kb/(kb+km)","={kb}/({kb}+{km})","-"),
 ("sec","Preload & tegangan"),
 ("out","Fi","Preload Fi = fi Sp At","={fi}*{Sp}*{At}","N"),
 ("out","Tq","Torsi pengencangan K Fi d","={K}*{Fi}*{d}/1000","N.m"),
 ("out","si","Tegangan preload Fi/At","={Fi}/{At}","MPa"),
 ("out","sa","Tegangan alternating C (Pmax - Pmin)/(2 At)","={Cj}*({Pmax}-{Pmin})/(2*{At})","MPa"),
 ("out","sm","Tegangan rata-rata C (Pmax + Pmin)/(2 At) + Fi/At","={Cj}*({Pmax}+{Pmin})/(2*{At})+{si}","MPa"),
 ("sec","Faktor keamanan"),
 ("out","nf","Fatigue (Goodman) Se (Sut - si)/(Sut sa + Se (sm - si))","={Se}*({Sut}-{si})/({Sut}*{sa}+{Se}*({sm}-{si}))","-"),
 ("out","nl","Faktor beban (Sp At - Fi)/(C Pmax)","=({Sp}*{At}-{Fi})/({Cj}*{Pmax})","-"),
 ("out","np","Proof pada beban maks Sp At /(C Pmax + Fi)","={Sp}*{At}/({Cj}*{Pmax}+{Fi})","-"),
 ("out","n0","Pemisahan sambungan Fi /(Pmax (1 - C))","={Fi}/({Pmax}*(1-{Cj}))","-"),
 ("out","ok","Status",'=IF(AND({nf}>=1.5,{nl}>=1.2,{np}>=1,{n0}>=1.5),"AMAN","PERIKSA butir faktor keamanan")',""),
], ["Pendekatan Shigley (Bab 8): kekakuan bahan kerucut 30 deg, satu bahan. Gasket, banyak lapisan, dan beban geser tidak termasuk.", "Untuk desain kritis ikuti VDI 2230; efek relaksasi (embedding) dan preload scatter diabaikan."])
ws.column_dimensions["F"].width = 18
for c in "GHIJ": ws.column_dimensions[c].width = 12
put_table(ws, 4, 6, ["Kelas","Sp","Sy","Sut","Se (ulir digulung)"], [list(x) for x in GR])
dv = DataValidation(type="list", formula1="=$F$5:$F$8", allow_blank=False); ws.add_data_validation(dv); dv.add(a["gr"])

# ================= Naf kerucut & pegas kerucut =================
sheet("NafKerucut", "SAMBUNGAN POROS-NAF KERUCUT (taper fit dengan mur penarik)", [
 ("sec","Data"),
 ("in","T","Torsi yang harus ditransmisikan",400,"N.m"),
 ("in","fs","Faktor servis / keamanan slip",1.5,"-"),
 ("in","d1","Diameter kecil kerucut",40,"mm"),
 ("in","C","Kemiringan kerucut (perubahan diameter / panjang)",0.1,"-","1:10 = 0.1; 1:5 = 0.2; 1:20 = 0.05"),
 ("in","L","Panjang dudukan kerucut",50,"mm"),
 ("in","Dh","Diameter luar naf",80,"mm"),
 ("in","mu","Koefisien gesek",0.12,"-","Baja kering 0.12; berminyak 0.08"),
 ("in","Fa","Gaya aksial dari mur penarik",40000,"N"),
 ("in","Sy","Tegangan luluh naf",350,"MPa"),
 ("sec","Geometri"),
 ("out","d2","Diameter besar d1 + C L","={d1}+{C}*{L}","mm"),
 ("out","dm","Diameter rata-rata","=({d1}+{d2})/2","mm"),
 ("out","al","Setengah sudut kerucut atan(C/2)","=DEGREES(ATAN({C}/2))","deg"),
 ("out","A","Luas kontak pi dm L / cos(alpha)","=PI()*{dm}*{L}/COS(RADIANS({al}))","mm2"),
 ("sec","Kapasitas"),
 ("out","f","Faktor gaya aksial sin a + mu cos a","=SIN(RADIANS({al}))+{mu}*COS(RADIANS({al}))","-"),
 ("out","N","Gaya normal N = Fa / faktor","={Fa}/{f}","N"),
 ("out","pc","Tekanan kontak N/A","={N}/{A}","MPa"),
 ("out","Tc","Torsi kapasitas mu N dm /2","={mu}*{N}*{dm}/2000","N.m"),
 ("out","ss","Faktor keamanan slip Tc / T","={Tc}/{T}","-"),
 ("out","Fr","Gaya aksial minimum untuk T fs","=2*1000*{T}*{fs}/({mu}*{dm})*{f}","N"),
 ("out","Fp","Gaya lepas (melepas kerucut) N (mu cos a - sin a)","={N}*({mu}*COS(RADIANS({al}))-SIN(RADIANS({al})))","N","Negatif = kerucut terlepas sendiri (tidak self-holding)"),
 ("sec","Tegangan naf"),
 ("out","sh","Tegangan keliling pc (Dh^2+dm^2)/(Dh^2-dm^2)","={pc}*({Dh}^2+{dm}^2)/({Dh}^2-{dm}^2)","MPa"),
 ("out","she","Tegangan setara Tresca 2 pc Dh^2/(Dh^2-dm^2)","=2*{pc}*{Dh}^2/({Dh}^2-{dm}^2)","MPa"),
 ("out","SFh","Faktor keamanan naf Sy / sigma","={Sy}/{she}","-"),
 ("out","sl","Self-holding (mu > tan alpha)",'=IF({mu}>TAN(RADIANS({al})),"Ya","TIDAK - perlu penguncian")',""),
 ("out","ok","Status",'=IF(AND({ss}>={fs},{SFh}>=1.5,{mu}>TAN(RADIANS({al}))),"AMAN","PERIKSA (slip, tegangan naf, atau self-holding)")',""),
], ["Pendekatan elastis, gesek konstan. Hasil sensitif terhadap mu dan kualitas permukaan; kunci kecil (pasak) sering ditambahkan sebagai pengaman.", "Kemiringan kerucut standar: Morse, metrik 1:20, 1:10 (shaft ends), 1:30; pilih sesuai standar yang dipakai."])

sheet("PegasKerucut", "PEGAS ULIR KERUCUT (conical compression spring)", [
 ("sec","Data"),
 ("in","d","Diameter kawat",3,"mm"),
 ("in","D1","Diameter rata-rata lilitan kecil",20,"mm"),
 ("in","D2","Diameter rata-rata lilitan besar",40,"mm"),
 ("in","Na","Lilitan aktif",6,"-"),
 ("in","ec","Lilitan mati ujung",1,"-","Total untuk kedua ujung"),
 ("in","L0","Panjang bebas",60,"mm"),
 ("in","F","Gaya kerja",60,"N"),
 ("in","G","Modulus geser",79300,"MPa"),
 ("in","Ssy","Tegangan geser izin",700,"MPa"),
 ("sec","Kekakuan & defleksi"),
 ("out","k","Kekakuan awal G d^4 /(2 Na (D1+D2)(D1^2+D2^2))","={G}*{d}^4/(2*{Na}*({D1}+{D2})*({D1}^2+{D2}^2))","N/mm"),
 ("out","y","Defleksi linear F/k","={F}/{k}","mm","Pegas kerucut menjadi progresif bila lilitan besar mulai menumpuk"),
 ("out","nes","Lilitan dapat masuk satu sama lain (telescoping)",'=IF(({D2}-{D1})/(2*{Na})>={d},"Ya","Tidak")',"","Selisih radial per lilitan >= d"),
 ("out","Hs","Tinggi blok","=IF({nes}=\"Ya\",({ec}+1)*{d},({Na}+{ec})*{d})","mm"),
 ("out","dmax","Defleksi maksimum L0 - Hs","={L0}-{Hs}","mm"),
 ("out","Fs","Gaya saat blok (estimasi linear)","={k}*{dmax}","N"),
 ("sec","Tegangan"),
 ("out","C2","Indeks lilitan besar D2/d","={D2}/{d}","-"),
 ("out","Kw","Faktor Wahl","=(4*{C2}-1)/(4*{C2}-4)+0.615/{C2}","-"),
 ("out","t","Tegangan geser maks pada F","={Kw}*8*{F}*{D2}/(PI()*{d}^3)","MPa"),
 ("out","SF","Faktor keamanan","={Ssy}/{t}","-"),
 ("out","ts","Tegangan pada gaya blok","={Kw}*8*{Fs}*{D2}/(PI()*{d}^3)","MPa"),
 ("out","ok","Status",'=IF(AND({SF}>=1.2,{y}<={dmax}),"AMAN","PERIKSA (tegangan atau defleksi > batas blok)")',""),
], ["Rumus kekakuan dengan teori Castigliano untuk pegas kerucut (lilitan dianggap hampir datar). Karakter progresif dari tumpukan lilitan bertahap tidak dimodel.", "Fatigue dan penumpukan lilitan tidak dicek; untuk pegas telescoping gunakan jumlah lilitan mati yang sesuai."])

wb.save("/home/user/elemen-mesin/ElemenMesin.xlsx")
print("ok")
