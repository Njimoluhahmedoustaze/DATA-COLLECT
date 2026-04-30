let myCharts = {};
const neon = { blue: '#3b82f6', emerald: '#10b981', rose: '#f43f5e', amber: '#f59e0b', white: '#ffffff' };

function tab(id) {
    document.querySelectorAll('.tab-content').forEach(c => c.classList.add('hidden'));
    document.getElementById('tab-' + id).classList.remove('hidden');
    document.querySelectorAll('nav button').forEach(btn => {
        btn.classList.remove('text-blue-400', 'bg-blue-500/10', 'border-blue-500/30');
        btn.classList.add('text-slate-400');
    });
    const activeBtn = document.getElementById('t-' + id);
    if(activeBtn) {
        activeBtn.classList.replace('text-slate-400', 'text-blue-400');
        activeBtn.classList.add('bg-blue-500/10', 'border-blue-500/30');
    }
    refreshData(id);
}

async function refreshData(activeTab) {
    // 1. Mise à jour du tableau CRUD
    try {
        const resTable = await fetch('/api/donnees_all');
        const entries = await resTable.json();
        const tableBody = document.getElementById('db-body');
        if (tableBody) {
            tableBody.innerHTML = entries.map(r => `
                <tr class="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td class="p-4 text-blue-500 font-mono text-xs">#${r.id}</td>
                    <td class="p-4 text-sm text-slate-300">${r.age} ans (${r.sexe})</td>
                    <td class="p-4 text-emerald-400 font-bold">${r.travail}h</td>
                    <td class="p-4 text-rose-400 font-bold">${r.distraction}h</td>
                    <td class="p-4 text-blue-400 font-black">${r.performance}%</td>
                    <td class="p-4"><button onclick="deleteEntry(${r.id})" class="text-red-500/50 hover:text-red-500 text-[10px] font-bold uppercase">Supprimer</button></td>
                </tr>
            `).join('');
        }
    } catch (e) { console.error(e); }

    // 2. Stats et Insights
    try {
        const resStats = await fetch('/api/stats');
        const d = await resStats.json();
        
        if (d.status === 'ready') {
            document.getElementById('stat-moy').innerText = Math.round(d.stats.moyenne) + "%";
            const corrContainer = document.getElementById('stat-med');
            if (corrContainer) {
                corrContainer.innerText = d.stats.corr_dist;
                if(corrContainer.previousElementSibling) corrContainer.previousElementSibling.innerText = "Correlation entre la performance et le temps de travail";
            }
            document.getElementById('stat-cnt').innerText = d.stats.count;

            if (activeTab === 'insights') {
                document.getElementById('insight-list').innerHTML = d.insights.map(i => `
                    <li class="p-3 bg-blue-500/5 border-l-4 border-blue-500 rounded-r-lg text-slate-300 text-sm mb-2 italic">${i}</li>
                `).join('');

                // --- NOTE MÉTHODOLOGIQUE AGRANDIE ---
                document.getElementById('formulas').innerHTML = `
                    <div class="flex flex-col gap-6 mt-6">
                        <div class="p-6 glass border-blue-500/20 rounded-2xl shadow-lg">
                            <h4 class="text-blue-400 font-bold text-xs uppercase tracking-widest mb-6 text-center italic">📊 Audit Technique</h4>
                            <div class="grid grid-cols-2 gap-8 text-center">
                                <div class="bg-white/5 p-4 rounded-xl border border-white/10">
                                    <p class="text-slate-500 text-[11px] mb-1">Variance (σ²)</p>
                                    <p class="text-3xl font-mono font-black text-white">${d.stats_desc.performance.var}</p>
                                </div>
                                <div class="bg-white/5 p-4 rounded-xl border border-white/10">
                                    <p class="text-slate-500 text-[11px] mb-1">Covariance (T/P)</p>
                                    <p class="text-3xl font-mono font-black text-emerald-400">${d.covariance.travail_perf}</p>
                                </div>
                            </div>
                        </div>

                        <div class="p-8 glass border-amber-500/40 rounded-2xl shadow-[0_0_30px_rgba(245,158,11,0.2)] bg-amber-500/5">
                            <div class="flex items-center gap-4 mb-4">
                                <div class="p-3 bg-amber-500/20 rounded-full text-amber-400 text-3xl">💡</div>
                                <h4 class="text-amber-400 font-black text-xl uppercase tracking-tight">Note Méthodologique</h4>
                            </div>
                            <div class="space-y-6">
                                <p class="text-slate-300 text-lg leading-relaxed">Impact des distractions calculé via <span class="bg-amber-500/20 px-2 py-1 rounded font-mono text-amber-200">r = ${d.stats.corr_dist}</span>.</p>
                                <div class="p-8 bg-black/40 rounded-xl border border-white/5 text-center">
                                    <p class="text-slate-500 text-xs uppercase mb-4 tracking-widest">Modèle de Régression Linéaire</p>
                                    <p class="text-4xl md:text-6xl font-mono text-white tracking-tighter">Y = <span class="text-blue-400">${d.regression.a}</span>X + <span class="text-rose-400">${d.regression.b}</span></p>
                                </div>
                                <p class="text-slate-400 text-base italic border-t border-white/10 pt-4"><b>Interprétation :</b> Pour chaque heure de travail (X), la performance (Y) croît de <b>${d.regression.a}%</b>.</p>
                            </div>
                        </div>
                    </div>`;
            }

            if (activeTab === 'charts') {
                drawChart('c1', 'line', d.raw.labels, d.raw.performance, 'Performance %', neon.blue);
                drawChart('c2', 'bar', d.raw.labels, d.raw.travail, 'Travail (h)', neon.emerald);
                const ctx3 = document.getElementById('c3').getContext('2d');
                if (myCharts['c3']) myCharts['c3'].destroy();
                myCharts['c3'] = new Chart(ctx3, {
                    data: { datasets: [
                        { type: 'scatter', label: 'Points', data: d.raw.travail.map((v, i) => ({x: v, y: d.raw.performance[i]})), backgroundColor: neon.amber },
                        { type: 'line', label: 'Régression', data: d.regression.points, borderColor: neon.white, borderDash: [5, 5], fill: false, pointRadius: 0 }
                    ]},
                    options: { responsive: true, maintainAspectRatio: false }
                });
                drawChart('c4', 'line', d.raw.labels, d.raw.distraction, 'Distraction', neon.rose);
            }
        }
    } catch (e) { console.warn("Init..."); }
}

function drawChart(id, type, labels, data, label, color) {
    const ctx = document.getElementById(id);
    if (!ctx) return;
    if (myCharts[id]) myCharts[id].destroy();
    myCharts[id] = new Chart(ctx.getContext('2d'), {
        type: type,
        data: { labels: labels, datasets: [{ label: label, data: data, borderColor: color, backgroundColor: color + '22', fill: true, tension: 0.4 }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
    });
}

document.getElementById('dataForm').onsubmit = async (e) => {
    e.preventDefault();
    const payload = {
        age: parseInt(document.getElementById('age').value), sexe: document.getElementById('sexe').value,
        travail: parseFloat(document.getElementById('travail').value), distraction: parseFloat(document.getElementById('dist').value),
        performance: parseFloat(document.getElementById('perf').value)
    };
    const res = await fetch('/api/donnees', { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(payload) });
    if (res.ok) { e.target.reset(); tab('data'); }
};

async function deleteEntry(id) {
    if(confirm("Supprimer ?")) { await fetch(`/api/donnees_delete/${id}`, { method: 'DELETE' }); refreshData('data'); }
}

window.onload = () => tab('form');