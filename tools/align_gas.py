import json,re,subprocess,numpy as np
L=[("R","Pak, kok di warung ini bau gas ya?"),("S","Ah, perasaan kamu aja, Raka. Bapak mau nyalain rokok dulu."),("B","Eh jangan, Pak! Tunggu dulu!"),("S","Kenapa sih? Cuma korek kecil kok."),("B","Gas elpiji itu lebih berat dari udara, Pak. Dia ngendap di lantai, bukan terbang ke atas."),("R","Jadi bau gasnya numpuk di bawah kaki kita?"),("B","Betul. Sekali kena percikan api, bisa meledak."),("R","Tapi Pak, gas itu kan aslinya nggak ada baunya?"),("B","Iya, baunya sengaja ditambahkan supaya kalau bocor kita langsung tahu. Jadi kalau tercium, jangan disepelekan."),("S","Kalau gitu Bapak nyalain kipas aja biar gasnya pergi."),("B","Jangan! Kipas sama saklar lampu juga bisa mengeluarkan percikan listrik!"),("S","Waduh, terus Bapak harus ngapain?"),("B","Pertama buka pintu dan jendela lebar-lebar."),("R","Aku buka, Pak!"),("B","Lalu lepas regulator, tutup katup tabung pakai kain basah, dan bawa tabungnya keluar ke tempat terbuka."),("S","Biar Bapak yang bawa. Berat juga ya."),("R","Terus gimana tahu bocornya dari mana, Pak?"),("B","Olesi sambungan selang dan regulator pakai air sabun. Kalau ada gelembung, di situ bocornya."),("R","Wah, ada gelembung di sambungan selang!"),("S","Berarti selangnya yang rusak. Besok Bapak ganti, janji!"),("B","Selang juga jangan sampai tertekuk atau tertindih ya, Pak."),("B","Dan jangan colok-colok katup tabungnya. Kalau gasnya nggak keluar, tukar saja ke agen terdekat."),("R","Satu lagi, jangan taruh stop kontak dekat kompor."),("S","Siap, Bapak catat semuanya. Lain kali Bapak nggak sepelekan lagi."),("B","Ingat ya, kalau bau gas jangan nyalain api atau listrik, buka jendela, bawa tabung keluar."),("R","Aman dulu, baru nyalain kompor!")]
out=subprocess.run("ffmpeg -v info -i engine/audio/gas.mp3 -af silencedetect=noise=-35dB:d=0.15 -f null - 2>&1",shell=True,capture_output=True,text=True).stdout
st=[float(x) for x in re.findall(r"silence_start: ([\d.]+)",out)]; en=[float(x) for x in re.findall(r"silence_end: ([\d.]+)",out)]
sil=[(a,b) for a,b in zip(st,en)]; T=92.1077
speech0=sil[0][1] if sil and sil[0][0]<0.3 else 0.0
cand=[(a+b)/2 for a,b in sil if a>1 and b<T-0.5]
w=[len(t)+5*len(re.findall(r"[.,!?]",t)) for _,t in L]; cw=np.cumsum([0]+w)/sum(w)
n=len(L); end=T-0.25; tgt=[speech0+cw[i]*(end-speech0) for i in range(1,n)]
INF=1e9; m=len(cand); dp=np.full((n,m),INF); bk=np.zeros((n,m),int)
for j in range(m): dp[1][j]=abs(cand[j]-tgt[0])
for i in range(2,n):
    for j in range(m):
        for k in range(j):
            c=dp[i-1][k]+abs(cand[j]-tgt[i-1])
            if c<dp[i][j]: dp[i][j]=c; bk[i][j]=k
j=int(np.argmin(dp[n-1])); b=[j]
for i in range(n-1,1,-1): j=bk[i][j]; b.append(j)
b=b[::-1]; bounds=[speech0]+[cand[j] for j in b]+[end]
lines=[]
for i,(s,t) in enumerate(L):
    a0,a1=bounds[i],bounds[i+1]
    # kata: bagi menurut bobot huruf, tahan di akhir untuk jeda
    ws=t.split(); wl=np.array([len(x)+3*bool(re.search(r"[.,!?]$",x)) for x in ws],float); c=np.cumsum(np.r_[0,wl])/wl.sum(); span=(a1-a0)-0.12
    lines.append({"who":s,"text":t,"t0":round(a0+0.02,3),"t1":round(a1-0.05,3),"words":[[x,round(a0+c[k]*span,3)] for k,x in enumerate(ws)]})
json.dump({"duration":round(T,3),"lines":lines},open("engine/film/gas-lines.json","w"),ensure_ascii=False,indent=0)
for l in lines: print(f'{l["t0"]:6.2f}-{l["t1"]:6.2f} {l["who"]} {l["text"][:48]}')
