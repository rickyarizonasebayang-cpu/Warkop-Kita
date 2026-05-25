const menuData = {

"TEH":[
{nama:"Teh Manis Panas",harga:5000},
{nama:"Teh Manis Dingin",harga:6000},
{nama:"Teh Susu Pendek",harga:10000},
{nama:"Teh Susu Panjang",harga:12000},
{nama:"Teh Susu Dingin",harga:12000},
{nama:"TST",harga:14000}
],

"KOPI":[
{nama:"Kopi",harga:6000},
{nama:"Kopi Dingin",harga:8000},
{nama:"Kopi Susu Pendek",harga:11000},
{nama:"Kopi Susu Panjang",harga:12000},
{nama:"Kopi Susu Dingin",harga:13000}
],

"MILO":[
{nama:"Milo Panas",harga:7000},
{nama:"Milo Dingin",harga:8000},
{nama:"Milo Susu Panas",harga:9000},
{nama:"Milo Susu Dingin",harga:10000}
],

"CHOCOLATOS":[
{nama:"Chocolatos Panas",harga:7000},
{nama:"Chocolatos Dingin",harga:8000}
],

"LAINNYA":[
{nama:"Pop Mie",harga:8000},
{nama:"Indomie K/G",harga:12000}
]

};

let mejaAktif = null;
let kategoriAktif = "Semua";
let totalTagihan = 0;

const dataPOS = JSON.parse(localStorage.getItem("dataPOS")) || {
    pesanan:{},
    laporan:[]
};

for(let i=1;i<=20;i++){
    if(!dataPOS.pesanan[i]){
        dataPOS.pesanan[i]=[];
    }
}

function simpanData(){
    localStorage.setItem("dataPOS",JSON.stringify(dataPOS));
}

function formatRupiah(angka){
    return new Intl.NumberFormat('id-ID',{
        style:'currency',
        currency:'IDR',
        minimumFractionDigits:0
    }).format(angka);
}

/* JAM */
function updateClock(){
    document.getElementById("clock").innerText =
    new Date().toLocaleTimeString('id-ID');
}
setInterval(updateClock,1000);
updateClock();

/* RENDER MEJA */
function renderMeja(){

    const nav = document.getElementById("table-nav");

    nav.innerHTML = '';

    for(let i=1;i<=20;i++){

        const btn = document.createElement("button");

        btn.className='table-btn';

        if(mejaAktif===i){
            btn.classList.add('active');
        }

        if(dataPOS.pesanan[i].length>0){
            btn.classList.add('occupied');
        }

        btn.innerText='Meja '+i;

        btn.onclick=()=>{
            pilihMeja(i);
        };

        nav.appendChild(btn);
    }
}

function pilihMeja(no){

    mejaAktif=no;

    document.getElementById("cart-header").innerText =
    "Pesanan Meja : "+no;

    renderMeja();

    updateCart();
}

/* KATEGORI */
function renderKategori(){

    const wrap=document.getElementById("category-filters");

    wrap.innerHTML='';

    const semua=document.createElement("button");

    semua.className='btn-filter active';

    semua.innerText='Semua';

    semua.onclick=function(){

        kategoriAktif='Semua';

        updateFilterButton(this);

        filterMenu();
    };

    wrap.appendChild(semua);

    for(let kategori in menuData){

        const btn=document.createElement("button");

        btn.className='btn-filter';

        btn.innerText=kategori;

        btn.onclick=function(){

            kategoriAktif=kategori;

            updateFilterButton(this);

            filterMenu();
        };

        wrap.appendChild(btn);
    }
}

function updateFilterButton(activeBtn){

    document.querySelectorAll('.btn-filter')
    .forEach(btn=>btn.classList.remove('active'));

    activeBtn.classList.add('active');
}

/* MENU */
function filterMenu(){

    const keyword=document.getElementById("searchInput")
    .value.toLowerCase();

    const menuList=document.getElementById("menu-list");

    menuList.innerHTML='';

    for(let kategori in menuData){

        if(kategoriAktif!=='Semua' && kategori!==kategoriAktif){
            continue;
        }

        const hasil=menuData[kategori]
        .filter(item=>
            item.nama.toLowerCase().includes(keyword)
        );

        if(hasil.length>0){

            const title=document.createElement('h2');

            title.className='category-title';

            title.innerText=kategori;

            menuList.appendChild(title);

            const grid=document.createElement('div');

            grid.className='menu-grid';

            hasil.forEach(item=>{

                const div=document.createElement('div');

                div.className='menu-item';

                div.innerHTML=`
                    <div class="menu-name">${item.nama}</div>
                    <div class="menu-price">${formatRupiah(item.harga)}</div>
                `;

                div.onclick=()=>{
                    tambahKeranjang(item.nama,item.harga);
                };

                grid.appendChild(div);

            });

            menuList.appendChild(grid);
        }
    }
}

/* CART */
function tambahKeranjang(nama,harga){

    if(mejaAktif===null){
        alert("Pilih meja dulu");
        return;
    }

    const keranjang=dataPOS.pesanan[mejaAktif];

    const existing=keranjang.find(item=>item.nama===nama);

    if(existing){
        existing.qty++;
    }else{
        keranjang.push({
            nama,
            harga,
            qty:1
        });
    }

    simpanData();

    updateCart();

    renderMeja();
}

function ubahQty(index,change){

    const keranjang=dataPOS.pesanan[mejaAktif];

    keranjang[index].qty += change;

    if(keranjang[index].qty<=0){
        keranjang.splice(index,1);
    }

    simpanData();

    updateCart();

    renderMeja();
}

function updateCart(){

    const cart=document.getElementById("cart-items");

    cart.innerHTML='';

    totalTagihan=0;

    if(mejaAktif===null){
        return;
    }

    const keranjang=dataPOS.pesanan[mejaAktif];

    if(keranjang.length===0){

        cart.innerHTML='<p>Belum ada pesanan</p>';

        document.getElementById("btn-checkout")
        .disabled=true;

        document.getElementById("total-price")
        .innerText=formatRupiah(0);

        return;
    }

    document.getElementById("btn-checkout")
    .disabled=false;

    keranjang.forEach((item,index)=>{

        const subtotal=item.harga*item.qty;

        totalTagihan+=subtotal;

        cart.innerHTML+=`
        <div class="cart-item">

            <div>
                <div>${item.nama}</div>
                <small>
                ${formatRupiah(item.harga)}
                x ${item.qty}
                </small>
            </div>

            <div class="cart-controls">

                <button
                class="btn-qty"
                onclick="ubahQty(${index},-1)">
                -
                </button>

                <span>${item.qty}</span>

                <button
                class="btn-qty"
                onclick="ubahQty(${index},1)">
                +
                </button>

            </div>

        </div>
        `;
    });

    document.getElementById("total-price")
    .innerText=formatRupiah(totalTagihan);
}

/* BAYAR */
function bukaModalBayar(){

    document.getElementById("modalBayar")
    .style.display='flex';

    document.getElementById("modal-tagihan")
    .innerText=formatRupiah(totalTagihan);

    document.getElementById("inputUang").value='';

    document.getElementById("btn-konfirmasi")
    .disabled=true;
}

function tutupModalBayar(){
    document.getElementById("modalBayar")
    .style.display='none';
}

function hitungKembalian(){

    const uang=
    parseInt(document.getElementById("inputUang").value)||0;

    const kembali=uang-totalTagihan;

    document.getElementById("teks-kembalian")
    .innerText=
    "Kembalian : "+formatRupiah(kembali);

    document.getElementById("btn-konfirmasi")
    .disabled=kembali<0;
}

function prosesPembayaran(){

    const keranjang=dataPOS.pesanan[mejaAktif];

    keranjang.forEach(item=>{

        dataPOS.laporan.push({
            nama:item.nama,
            qty:item.qty,
            total:item.harga*item.qty
        });

    });

    alert("Pembayaran berhasil");

    dataPOS.pesanan[mejaAktif]=[];

    simpanData();

    tutupModalBayar();

    updateCart();

    renderMeja();
}

/* LAPORAN */
function bukaModalLaporan(){

    document.getElementById("modalLaporan")
    .style.display='flex';

    const list=document.getElementById("laporan-list");

    list.innerHTML='';

    let omset=0;

    dataPOS.laporan.forEach(item=>{

        omset += item.total;

        list.innerHTML += `
        <div class="report-item">
            <div>${item.qty}x ${item.nama}</div>
            <div>${formatRupiah(item.total)}</div>
        </div>
        `;
    });

    document.getElementById("laporan-omset")
    .innerText=formatRupiah(omset);
}

function tutupModalLaporan(){

    document.getElementById("modalLaporan")
    .style.display='none';
}

function resetLaporan(){

    if(confirm("Reset laporan?")){

        dataPOS.laporan=[];

        simpanData();

        bukaModalLaporan();
    }
}

/* INIT */
renderMeja();

renderKategori();

filterMenu();