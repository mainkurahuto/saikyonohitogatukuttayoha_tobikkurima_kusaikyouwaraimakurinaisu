// ================================================
// 最初に1回だけやること（ほかのファイルを全部読み込んでから）
// ================================================
initSynthUI();
initSynthViews();
initPadEdit();
initFxEdit();
renderLoopSelects();
loadAutosave();      // 前に作っていたものがあれば戻す
loadUsedGm();        // 本物の楽器を使っていたら、その音を読み込んでおく（gm.js）
commitHistory();     // 今の中身を「元に戻す」の出発点にする
applyBookDaw();      // 今までに行ったステップの道具だけ出してから、最初の1回を描く
renderExplain();
prepareSoundsIdle(); // ドラムの音などを、ひまなときに作っておく

// スマホ・タブレット（マウスがない画面）で開いたら、お知らせを出す
if (window.matchMedia("(pointer: coarse) and (hover: none)").matches || window.innerWidth < 700) {
  $("mobile-note").hidden = false;
  $("mobile-ok").addEventListener("click", () => { $("mobile-note").hidden = true; });
}
