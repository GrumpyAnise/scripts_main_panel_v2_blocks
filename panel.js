(() => {
    const HOST_ID = 'vkpanel';
    const old = document.getElementById(HOST_ID);
    if (old) { old.remove(); return; }

    const z = ms => new Promise(r => setTimeout(r, ms));
    const nm = x => String(x).replace('-', '');
    const ls = localStorage;
    const owner = (location.pathname.match(/album(-?\d+)_/) || [])[1];

    let tok = ls.vkdl_tok || '';
    let dir = null;
    let stop = 0, bsy = 0, pz = 0, tw = null;

    const host = document.createElement('div');
    host.id = HOST_ID;
    host.style.cssText = 'all:initial;position:fixed;z-index:2147483647;top:70px;right:14px;';
    const sh = host.attachShadow({ mode: 'open' });
    sh.innerHTML = `<style>
    :host{all:initial}
    .p{width:24em;font:12px/1.45 system-ui,Arial,sans-serif;background:#eee;color:#111;border:1px solid #bbb;border-radius:8px;box-shadow:0 6px 20px #0004;user-select:text}
    .h{display:flex;justify-content:space-between;align-items:center;padding:6px 8px;background:#e2e2e2;border-radius:8px 8px 0 0;cursor:move;font-weight:600}
    .h span{cursor:pointer;padding:0 4px}
    .b{padding:8px;display:flex;flex-direction:column;gap:5px}
    label{font-size:11px;color:#555}
    input{width:100%;box-sizing:border-box;padding:4px 6px;border:1px solid #bbb;border-radius:4px;font:12px system-ui;background:#fff;color:#111}
    input[type=date]{width:auto}
    input[type=checkbox]{width:auto;vertical-align:-2px}
    input[type=date]:disabled{opacity:.45;background:#f0f0f0;color:#888;border-color:#ccc;cursor:not-allowed}
    .r{display:flex;gap:5px;align-items:center}
    button{flex:1;padding:5px;border:1px solid #aaa;border-radius:4px;background:#f7f7f7;color:#111;cursor:pointer;font:12px system-ui}
    button:hover{background:#e9e9e9}
    .sm{flex:0 0 auto;padding:3px 7px;font-size:11px}
    .dim{font-size:11px;color:#666;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .st{min-height:15px;color:#2b6b33;font-size:11px}
    .lg{min-height:14px;font-size:11px;color:#a33;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .out{width:100%;box-sizing:border-box;height:70px;font:11px monospace}
    .hd{display:none}
  </style>
  <div class="p">
    <div class="h">Фото по автору <span class="min">–</span></div>
    <div class="b">
      <label>автор <input type="checkbox" class="all"> все</label>
      <div class="r"><input class="w"><button class="sm pk">клик</button></div>
      <label><input type="checkbox" class="lim"> только первые 50, без прокрутки</label>
      <label><input type="checkbox" class="dchk"> по дате (пусто = без границы)</label>
      <div class="r"><input type="date" class="df"> — <input type="date" class="dt"></div>
      <label>альбом для перемещения</label>
      <input class="al">
      <div class="r pre"></div>
      <div class="r"><button class="sm fd">Папка…</button><span class="dim dir">Загрузки</span></div>
      <div class="r"><button class="dl">Скачать</button><button class="mv">Переместить</button></div>
      <div class="r extra"></div>
      <div class="r"><button class="stop">Стоп</button><button class="pp">Пауза</button><button class="g">Дальше</button></div>
      <div class="st"></div>
      <div class="r"><button class="sm tb">Токен</button></div>
      <div class="hd ti2">
        <input class="ti" type="password" placeholder="vk1.a....">
        <div class="r" style="margin-top:5px"><button class="ts">Сохранить</button><button class="tr">Сбросить</button></div>
      </div>
      <textarea class="out" placeholder="результат"></textarea>
      <div class="r"><button class="sm cp">Копировать</button><button class="sm sv">Скачать текст</button></div>
      <div class="lg"></div>
    </div>
  </div>`;
    document.documentElement.append(host);

    const $ = s => sh.querySelector(s);
    const st = $('.st'), lg = $('.lg'), wi = $('.w'), alInp = $('.al'), ti = $('.ti'), tbox = $('.ti2'), dirL = $('.dir'), out = $('.out'), extra = $('.extra'), dfi = $('.df'), dti = $('.dt'), limC = $('.lim'), dchk = $('.dchk');

    function L(m) {
        lg.textContent = m;
        console.log('VK ' + m);
    }

    alInp.value = ls.vkdl_alb || '';
    alInp.oninput = () => { ls.vkdl_alb = alInp.value; };
    dfi.value = ls.vkdl_df || new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    dfi.oninput = () => { ls.vkdl_df = dfi.value; };
    dti.oninput = () => { ls.vkdl_dt = dti.value; };
    dti.value = ls.vkdl_dt || '';
    limC.checked = ls.vkdl_lim === '1';
    limC.onchange = () => { ls.vkdl_lim = limC.checked ? '1' : '0'; };
    dchk.checked = ls.vkdl_used === '1';
    const syncD = () => {
        dfi.disabled = dti.disabled = !dchk.checked;
    };
    dchk.onchange = () => {
        ls.vkdl_used = dchk.checked ? '1' : '0';
        syncD();
    };
    syncD();
    $('.all').checked = ls.vkdl_all === '1';
    $('.all').onchange = () => { ls.vkdl_all = $('.all').checked ? '1' : '0'; };

    const GRP = '-190176563';
    [['брони', 296082288], ['продано', 314772007], ['зеверолов', 314992851], ['сойка', 314994142]].forEach(p => {
        const b = document.createElement('button');
        b.className = 'sm';
        b.textContent = p[0];
        b.title = GRP + '_' + p[1];
        b.onclick = () => {
            alInp.value = GRP + '_' + p[1];
            ls.vkdl_alb = alInp.value;
            L('альбом: ' + p[0]);
        };
        $('.pre').append(b);
    });

    async function fetchT(url, ms) {
        const c = new AbortController();
        const h = setTimeout(() => c.abort(), ms || 25000);
        try {
            return await fetch(url, { signal: c.signal });
        } finally {
            clearTimeout(h);
        }
    }

    const dbp = new Promise((res, rej) => {
        const r = indexedDB.open('vkdl', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('s');
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
    });

    function dbGet(k) {
        return dbp.then(d => new Promise((res, rej) => {
            const x = d.transaction('s').objectStore('s').get(k);
            x.onsuccess = () => res(x.result);
            x.onerror = () => rej(x.error);
        }));
    }

    function dbSet(k, v) {
        return dbp.then(d => new Promise((res, rej) => {
            const x = d.transaction('s', 'readwrite').objectStore('s').put(v, k);
            x.onsuccess = () => res();
            x.onerror = () => rej(x.error);
        }));
    }

    function needTok() {
        tbox.classList.remove('hd');
        ti.focus();
        st.textContent = 'нужен токен';
        return new Promise(r => { tw = r; });
    }

    $('.min').onclick = () => {
        const b = $('.b');
        b.style.display = b.style.display === 'none' ? '' : 'none';
    };
    $('.tb').onclick = () => { tbox.classList.toggle('hd'); };
    $('.ts').onclick = () => {
        tok = ti.value.trim();
        ti.value = '';
        if (tok) ls.vkdl_tok = tok;
        tbox.classList.add('hd');
        if (tw) { const r = tw; tw = null; r(); }
        L(tok ? 'токен сохранён' : 'пусто');
    };
    $('.tr').onclick = () => { tok = ''; ls.removeItem('vkdl_tok'); L('токен сброшен'); };
    $('.pp').onclick = () => { pz = 1; st.textContent = 'пауза'; };
    $('.g').onclick = () => { pz = 0; };
    $('.stop').onclick = () => { stop = 1; };
    $('.cp').onclick = () => {
        navigator.clipboard.writeText(out.value);
        L('скопировано');
    };
    $('.sv').onclick = () => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([out.value], { type: 'text/plain' }));
        a.download = 'vk_out.txt';
        a.click();
    };

    let dx = 0, dy = 0, drag = false;
    $('.h').addEventListener('pointerdown', e => {
        drag = true;
        const r = host.getBoundingClientRect();
        dx = e.clientX - r.left;
        dy = e.clientY - r.top;
    });
    window.addEventListener('pointermove', e => {
        if (!drag) return;
        host.style.left = (e.clientX - dx) + 'px';
        host.style.top = (e.clientY - dy) + 'px';
        host.style.right = 'auto';
    });
    window.addEventListener('pointerup', () => { drag = false; });

    $('.fd').onclick = async () => {
        if (!window.showDirectoryPicker) { L('выбор папки недоступен — будет в Загрузки'); return; }
        try {
            dir = await window.showDirectoryPicker({ mode: 'readwrite', id: 'vkdl' });
            await dbSet('dir', dir).catch(() => { });
            dirL.textContent = dir.name;
            L('папка: ' + dir.name);
        } catch (e) {
            if (e.name !== 'AbortError') L('папка не выбрана');
        }
    };

    const SKIP = '#page_header, [class*="page_header"], [class*="top_profile"], [id*="page_header"]';

    function norm(s) {
        return String(s || '').trim().replace(/^@/, '').replace(/[?#].*$/, '').split('/').filter(Boolean).pop() || '';
    }

    function same(a, b) {
        if (!a || !b) return false;
        return a === b || a.replace(/^id/, '') === b.replace(/^id/, '');
    }

    function authorLink(box) {
        const ok = h => h && !/\/photo|\/album|\/wall|\/video|\/feed|\/board|^#|^javascript/i.test(h) &&
            /\/(id\d+|[\w.]+)\/?(?:[?#]|$)/.test(h);
        const pref = box.querySelector('a.author');
        if (pref) return pref;
        for (const a of box.querySelectorAll('a[href]')) {
            if (a.closest(SKIP)) continue;
            if (ok(a.getAttribute('href'))) return a;
        }
        return box.querySelector('a.reply_image') || null;
    }

    const MO = { янв: 0, фев: 1, мар: 2, апр: 3, май: 4, мая: 4, июн: 5, июл: 6, авг: 7, сен: 8, окт: 9, ноя: 10, дек: 11 };

    var prefMap = new Map();

    function slug(s) {
        return String(s || '')
            .replace(/[\\/:*?"<>|]+/g, ' ')
            .replace(/[\u0000-\u001f]/g, ' ')
            .trim()
            .replace(/\s+/g, '_')
            .replace(/_+/g, '_')
            .replace(/^_+|_+$/g, '')
            .replace(/\.+$/, '')
            .toLowerCase()
            .slice(0, 60);
    }

    function buildPrefs() {
        prefMap = new Map();
        document.querySelectorAll('.reply_wrap').forEach(b => {
            const al = authorLink(b);
            if (!al) return;
            const s = slug((al.textContent || '').trim() || norm(al.getAttribute('href')));
            if (!s) return;
            b.querySelectorAll('a[href*="/photo-"]').forEach(x => {
                const m = (x.getAttribute('href') || '').match(/\/photo(-?\d+)_(\d+)/);
                if (m) prefMap.set(m[1] + '_' + m[2], s);
            });
        });
    }

    function dateOf(box) {
        const d = box.querySelector('.reply_date, [class*="reply_date"], [datetime]');
        if (!d) return 0;
        const ab = d.getAttribute('datetime') || d.getAttribute('title');
        if (ab) {
            const p = Date.parse(ab);
            if (!isNaN(p)) return p;
        }
        const s = (d.textContent || '').trim().toLowerCase();
        if (!s) return 0;
        const now = Date.now();
        let m = s.match(/(\d+)\s*(мин|час|дн|нед)/);
        if (m) {
            const k = m[2][0];
            const mult = k === 'м' ? 6e4 : k === 'ч' ? 36e5 : k === 'д' ? 864e5 : 6048e5;
            return now - (+m[1]) * mult;
        }
        if (/сегодня/.test(s)) return now;
        if (/вчера/.test(s)) return now - 864e5;
        m = s.match(/(\d{1,2})[.\/](\d{1,2})[.\/](\d{2,4})/);
        if (m) {
            const y = +m[3] < 100 ? 2000 + (+m[3]) : +m[3];
            return new Date(y, +m[2] - 1, +m[1]).getTime();
        }
        m = s.match(/(\d{1,2})\s+([а-яё]{3,})/);
        if (m) {
            const mo = MO[m[2].slice(0, 3)];
            if (mo !== undefined) {
                const y = (s.match(/\d{4}/) || [new Date().getFullYear()])[0];
                return new Date(+y, mo, +m[1]).getTime();
            }
        }
        return 0;
    }

    $('.pk').onclick = () => {
        L('щёлкните по комментарию');
        host.style.pointerEvents = 'none';
        const f = e => {
            e.preventDefault();
            e.stopPropagation();
            document.removeEventListener('click', f, true);
            host.style.pointerEvents = '';
            const t = e.composedPath()[0];
            const box = t && t.closest ? t.closest('.reply_wrap') : null;
            if (!box) { L('тут нет фото'); return; }
            const a = authorLink(box);
            if (!a) { L('автор не распознан'); return; }
            wi.value = norm(a.getAttribute('href'));
            $('.all').checked = false;
            L('автор: ' + wi.value);
        };
        document.addEventListener('click', f, true);
    };

    function dateRange() {
        if (!dchk.checked) return { f: 0, t: 0 };
        const dv = [dfi.value, dti.value].filter(Boolean).sort();
        if (!dv.length) return { f: 0, t: 0 };
        return {
            f: new Date(dv[0] + 'T00:00:00').getTime(),
            t: new Date(dv[dv.length - 1] + 'T23:59:59').getTime()
        };
    }

    async function collect() {
        const who = norm(wi.value);
        const all = $('.all').checked || !who;
        const lim = limC.checked ? 50 : 0;
        const { f: df, t: dt } = dateRange();
        st.textContent = 'разбираю…';

        if (!lim) {
            let hh = 0, guard = 0;
            while (document.body.scrollHeight !== hh && !stop && guard < 300) {
                guard++;
                hh = document.body.scrollHeight;
                scrollTo(0, hh);
                await z(700);
            }
            scrollTo(0, 0);
        }

        try { buildPrefs(); } catch (e) { }

        const ids = new Set();
        const take = a => {
            const m = (a.getAttribute('href') || '').match(/\/photo(-?\d+)_(\d+)/);
            if (m && nm(m[1]) === nm(owner)) ids.add(m[1] + '_' + m[2]);
        };

        if (all && !df && !dt) {
            document.querySelectorAll('a[href*="/photo"]').forEach(take);
            const list = [...ids].slice(0, lim || undefined);
            if (!list.length) throw new Error('фото не найдено');
            L('фото: ' + list.length);
            return list;
        }

        const rows = [...document.querySelectorAll('.reply_wrap')];
        let noAuth = 0, byDate = 0, sample = '';
        for (const b of rows) {
            if (lim && ids.size >= lim) break;
            if (df || dt) {
                const t = dateOf(b);
                if (t && ((df && t < df) || (dt && t > dt))) { byDate++; continue; }
            }
            if (!all) {
                const a = authorLink(b);
                if (!a) { noAuth++; continue; }
                const seg = norm(a.getAttribute('href'));
                if (!sample) sample = seg;
                if (!same(seg, who)) continue;
            }
            b.querySelectorAll('a[href*="/photo-"]').forEach(take);
        }

        const list = [...ids].slice(0, lim || undefined);
        if (!list.length) {
            throw new Error(
                (all ? 'фото не найдено' : 'по «' + who + '» пусто') +
                ' (блоков ' + rows.length + ', без автора ' + noAuth + ', по дате ' + byDate + ', пример ' + (sample || '—') + ')'
            );
        }
        L((all ? 'фото: ' : 'своих: ') + list.length +
            (byDate ? ', по дате отсеяно ' + byDate : '') +
            (noAuth ? ', без автора ' + noAuth : ''));
        return list;
    }
    async function run(fn) {
        if (bsy) return;
        if (!owner) { L('откройте страницу комментариев к альбому'); return; }
        bsy = 1;
        stop = 0;
        try {
            await fn();
        } catch (e) {
            L('ошибка: ' + (e.message || e.error_msg || e));
        } finally {
            bsy = 0;
        }
    }

    async function saveFile(name, blob) {
        if (!dir) {
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = name;
            document.body.append(a);
            a.click();
            a.remove();
            return;
        }
        let f = name, i = 1;
        for (; ;) {
            try {
                await dir.getFileHandle(f);
                f = name.replace(/\.jpg$/, '_' + i + '.jpg');
                i++;
            } catch (e) {
                break;
            }
        }
        const fh = await dir.getFileHandle(f, { create: true });
        const w = await fh.createWritable();
        await w.write(blob);
        await w.close();
    }

    async function getChunk(chunk) {
        const q = new URLSearchParams({
            photos: chunk.join(','), extended: 0, photo_sizes: 1, access_token: tok, v: '5.131'
        });
        const r = await (await fetchT('https://api.vk.com/method/photos.getById?' + q, 20000)).json();
        if (r.error) throw r.error;
        return r.response || [];
    }

    async function moveOne(pair, ta, gr) {
        const parts = pair.split('_');
        const q = new URLSearchParams({
            owner_id: parts[0], photo_id: parts[1], target_album_id: ta, access_token: tok, v: '5.131'
        });
        if (gr) q.set('group_id', gr);
        const r = await (await fetchT('https://api.vk.com/method/photos.move?' + q, 20000)).json();
        if (r.error) throw r.error;
    }

    $('.dl').onclick = () => run(async () => {
        const list = await collect();
        if (!tok) await needTok();
        let ok = 0, fl = 0;
        for (let i = 0; i < list.length && !stop; i += 25) {
            while (pz && !stop) await z(300);
            const chunk = list.slice(i, i + 25);
            let items = null, err = null;
            for (let k = 0; k < 2 && !items; k++) {
                try {
                    items = await getChunk(chunk);
                } catch (e) {
                    err = e;
                    if (e.error_code === 5) break;
                    await z(1500);
                }
            }
            if (!items) {
                if (err && err.error_code === 5) {
                    tok = '';
                    ls.removeItem('vkdl_tok');
                    await needTok();
                    i -= 25;
                    continue;
                }
                L('пачка не получена ' + (err && err.error_code ? err.error_code : ''));
                fl += chunk.length;
                continue;
            }
            for (const p of items) {
                if (stop) break;
                while (pz && !stop) await z(300);
                const sizes = (p.sizes || []).slice().sort((a, b) => b.width * b.height - a.width * a.height);
                const sz = sizes[0];
                if (!sz) { fl++; continue; }
                try {
                    const r2 = await fetchT(sz.url, 30000);
                    if (!r2.ok) throw new Error('http');
                    const pfx = prefMap.get(p.owner_id + '_' + p.id);
                    await saveFile((pfx ? pfx + '_' : '') + p.owner_id + '_' + p.id + '_' + sz.type + '.jpg', await r2.blob());
                    ok++;
                    st.textContent = ok + ' из ' + list.length;
                } catch (e) {
                    fl++;
                }
                await z(350);
            }
        }
        st.textContent = 'Скачано ' + ok + ', ошибок ' + fl;
        L('готово');
    });

    $('.mv').onclick = () => run(async () => {
        const a = (alInp.value || '').trim();
        if (!a) { L('укажите альбом'); return; }
        const mm = a.match(/(-?\d+)_(\d+)/);
        const ta = mm ? mm[2] : (a.match(/(\d+)\D*$/) || [])[1];
        if (!ta) { L('не понял ID альбома'); return; }
        const list = await collect();
        if (!tok.includes('.')) await needTok();
        const gr = owner[0] === '-' ? owner.slice(1) : (mm && mm[1] < 0 ? mm[1].slice(1) : 0);
        let ok = 0, fl = 0;
        for (const pair of list) {
            if (stop) break;
            while (pz && !stop) await z(300);
            let done = false;
            for (let k = 0; k < 2 && !done; k++) {
                try {
                    await moveOne(pair, ta, gr);
                    ok++;
                    done = true;
                } catch (e) {
                    if (k === 0 && (e.error_code === 5 || e.error_code === 3)) {
                        tok = '';
                        ls.removeItem('vkdl_tok');
                        await needTok();
                        continue;
                    }
                    fl++;
                    done = true;
                }
            }
            st.textContent = 'Перемещено ' + ok + ', ошибок ' + fl;
            await z(400);
        }
        st.textContent = 'Итог: перемещено ' + ok + ', ошибок ' + fl;
        L('готово');
    });

    const api = {
        author: () => wi.value,
        status: m => { st.textContent = m; },
        log: L,
        collect,
        out: t => { out.value = t; },
        append: t => { out.value += t; },
        token: () => tok,
        needToken: needTok,
        setToken: t => { tok = t; ls.vkdl_tok = t; },
        stopped: () => stop,
        waitPause: async () => { while (pz && !stop) await z(300); }
    };
    window.__VKPANEL = api;

    (window.__VKBLOCKS || []).forEach(b => {
        const row = document.createElement('div');
        row.className = 'r';
        const btn = document.createElement('button');
        btn.textContent = b.title;
        btn.onclick = () => run(() => b.run(api));
        row.append(btn);
        extra.append(row);
    });

    (async () => {
        try {
            const h = await dbGet('dir');
            if (h) dirL.textContent = h.name + ' (нажмите «Папка…»)';
        } catch (e) { }
    })();

    L('готово к работе');
})();