// 🛍️ 테마 쇼케이스 (bookcafe)
// Only the buttons are added at start-up. The screen (cafe.js and one look, built from src/) is fetched once everything else is quiet.
const VERSION = '2.8.4';
let panel = null;
let opening = false;
const shared = { dirty: null };
const load = () => panel ||= import(`./cafe.js?v=${VERSION}`).catch(e => { panel = null; throw e; });

async function open() {
    if (opening) return;
    opening = true;
    try {
        await (await load()).open(shared);
    } catch (e) {
        console.error('[bookcafe]', e);
        toastr.error('테마 쇼케이스를 열지 못했어요. 새로고침한 뒤 다시 눌러 주세요.', '테마 쇼케이스');
    }
    opening = false;
}

function button(id, host, where, html) {
    if (!host || document.getElementById(id)) return;
    host.insertAdjacentHTML(where, html);
    const el = document.getElementById(id);
    const go = el.querySelector('.bookcafe-open') || el;
    // SillyTavern closes the wand menu when a click reaches the page, so a click in that menu must be let through.
    go.addEventListener('click', e => { if (!el.closest('#extensionsMenu')) e.stopPropagation(); open(); });
    go.addEventListener('keydown', e => { if (e.key === 'Enter') open(); });
}

function addButtons() {
    button('bookcafe_wand', document.getElementById('extensionsMenu'), 'beforeend', `
<div id="bookcafe_wand" class="list-group-item flex-container flexGap5 interactable" tabindex="0">
  <div class="fa-solid fa-swatchbook extensionsMenuExtensionButton"></div><span>테마 쇼케이스</span>
</div>`);
    button('bookcafe_settings', document.getElementById('extensions_settings2'), 'beforeend', `
<div id="bookcafe_settings" class="extension_settings"><div class="inline-drawer">
  <div class="inline-drawer-toggle inline-drawer-header bookcafe-open interactable" role="button" tabindex="0" title="테마 쇼케이스 열기">
    <b><i class="fa-solid fa-swatchbook"></i> 테마 쇼케이스 <small>v${VERSION}</small></b>
    <div class="inline-drawer-icon fa-solid fa-circle-chevron-right"></div>
  </div>
</div></div>`);
    button('bookcafe_theme', document.getElementById('themes'), 'afterend', `
<div id="bookcafe_theme" class="menu_button margin0 interactable" tabindex="0" title="테마 쇼케이스에서 고르기"><i class="fa-solid fa-swatchbook"></i></div>`);
}

addButtons();
{
    const { eventSource, event_types, eventTypes } = SillyTavern.getContext();
    eventSource.on((event_types || eventTypes).APP_READY, () => {
        addButtons();
        setTimeout(() => (window.requestIdleCallback || setTimeout)(() => load().then(m => m.warm()).catch(() => { /* tried again on opening */ })), 4000);
    });
    // Remember hand-made CSS edits that are not saved yet, so changing themes can ask first.
    const doc = $(document);
    doc.on('input', '#customCSS', () => { shared.dirty = SillyTavern.getContext().powerUserSettings.theme; });
    doc.on('click', '#ui-preset-update-button, #ui-preset-save-button', () => { shared.dirty = null; });
    doc.on('change', '#themes', () => { shared.dirty = null; });
}
