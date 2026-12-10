(function () {
  'use strict';
  var D = window.KL;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  /* 브라우저 저장소는 막힐 수 있어 try/catch + 메모리 대체 */
  var mem = {};
  var store = {
    get: function (k, def) {
      try { var v = localStorage.getItem(k); if (v != null) return JSON.parse(v); } catch (e) { /* ignore */ }
      return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : def;
    },
    set: function (k, v) {
      mem[k] = v;
      try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ }
    }
  };
  var KEYS = ['kl.checks', 'kl.board', 'kl.cal', 'kl.resolved', 'kl.inf', 'kl.cost', 'kl.fchk', 'kl.mode'];

  var badge = function (b) { return b ? '<span class="badge b-' + b + '">[' + D.badges[b] + ']</span>' : ''; };
  var useLabel = '<span class="badge b-use">사용 가능(조건부)</span>';
  var stBadge = function (st) {
    return st === 'ban' ? badge('ban') : st === 'verify' ? badge('verify') : useLabel;
  };

  var TABS = [
    { id: 'status', label: '📊 브랜드 현황' },
    { id: 'legal', label: '⚖️ 법적·표현 가이드' },
    { id: 'comp', label: '🔍 경쟁사 분석' },
    { id: 'seed', label: '🤝 인플루언서 시딩·공구' },
    { id: 'guide', label: '🧭 시딩·공구 가이드' },
    { id: 'plan', label: '🛰 채널·퍼널·비용' },
    { id: 'infl', label: '👥 인플루언서 관리' },
    { id: 'work', label: '📋 업무 관리' },
    { id: 'road', label: '🚀 브랜드 발전 방향' }
  ];
  var ui = {
    tab: 'status', proj: '전체',
    exprSt: 'all', exprScope: '전체', exprQ: '',
    compSub: 'balm', workSub: 'items', itemF: 'all', itemQ: '',
    mode: store.get('kl.mode', 'common') === 'prod' ? 'prod' : 'common', gprod: 'balm', gpurp: 'seed'
  };

  function head(title, desc) {
    return '<div class="page-head"><h2>' + title + '</h2><p>' + desc + '</p></div>';
  }
  function table(cols, rows, cls) {
    return '<div class="tbl-wrap"><table class="tbl ' + (cls || '') + '"><thead><tr>' +
      cols.map(function (c) { return '<th>' + c + '</th>'; }).join('') +
      '</tr></thead><tbody>' + rows.join('') + '</tbody></table></div>';
  }

  /* ───────── 탭 1 ───────── */
  function productCard(p) {
    return '<div class="card"><h3>' + esc(p.name) + '</h3><div class="hint">' + esc(p.en) + '</div>' +
      '<table class="kv" style="margin-top:10px">' +
      p.rows.map(function (r) {
        return '<tr><th>' + esc(r.k) + '</th><td>' + esc(r.v) + ' ' + badge(r.b) + '</td></tr>';
      }).join('') + '</table>' +
      '<div class="cols"><div class="col use"><h4>사용 가능 소구 ' + useLabel + '</h4><ul>' +
      p.usable.map(function (u) {
        return '<li>' + esc(u.t) + ' ' + badge(u.b) + '<small>' + esc(u.note) + '</small></li>';
      }).join('') + '</ul></div>' +
      '<div class="col hold"><h4>보류 소구</h4><ul>' +
      p.hold.map(function (h) { return '<li>' + esc(h.t) + ' ' + badge(h.b) + '</li>'; }).join('') +
      '</ul></div></div></div>';
  }
  function chanCard(c) {
    var chk = c.st === '운영 중' || c.st === '1회 진행';
    return '<div class="card"><h4>' + esc(c.n) + '<span class="tag ' + (chk ? 'st-ok' : 'st-chk') + '">' + esc(c.st) + '</span></h4>' +
      (c.id ? '<p class="hint">' + esc(c.id) + '</p>' : '') +
      '<p>' + esc(c.use) + '</p><p class="hint">' + esc(c.scope) + '</p>' +
      (c.url ? '<p class="u"><a href="' + esc(c.url) + '" target="_blank" rel="noopener noreferrer">' + esc(c.url) + '</a></p>' : '') + '</div>';
  }
  function projTable() {
    var list = D.projects.filter(function (p) { return ui.proj === '전체' || p.s === ui.proj; });
    return table(['프로젝트', '담당', '상태', '비고'], list.map(function (p) {
      return '<tr><td>' + esc(p.n) + '</td><td>' + esc(p.o) + '</td><td><span class="tag">' + esc(p.s) + '</span></td><td>' + esc(p.m) + '</td></tr>';
    }));
  }
  function viewStatus() {
    var cnt = function (s) { return D.projects.filter(function (p) { return p.s === s; }).length; };
    return head('브랜드 현황 · 제품 · 채널', '컨텍스트 1·2·6·7·9장 기준. 가격은 2026-11-07 관측 스냅샷이며 공식몰 확인 전입니다.') +
      '<div class="grid g2">' + D.products.map(productCard).join('') + '</div>' +
      '<div class="section"><h3>관리 채널 · SNS 5종</h3><div class="chan">' + D.channels.sns.map(chanCard).join('') + '</div>' +
      '<p class="hint" style="margin-top:8px">세팅은 완료됐지만 유튜브·틱톡·클립의 NOTEUM 운영 범위는 확인 필요입니다(10장 18번).</p></div>' +
      '<div class="section"><h3>판매처</h3><div class="chan">' + D.channels.shop.concat(D.channels.ext).map(chanCard).join('') + '</div>' +
      '<p class="hint" style="margin-top:8px">채널마다 가격이 다르므로 가격을 쓸 때는 기준 채널을 함께 적습니다. 지정 전용 채널 외 판매 중단 요청이 진행 중입니다(2026-10-13 기준).</p></div>' +
      '<div class="section"><h3>프로젝트 상태 <span class="hint">완료 ' + cnt('완료') + ' · 진행 중 ' + cnt('진행 중') + ' · 시작 전 ' + cnt('시작 전') + '</span></h3>' +
      '<div class="chips" style="margin-bottom:10px">' + ['전체', '완료', '진행 중', '시작 전'].map(function (f) {
        return '<button class="chip' + (ui.proj === f ? ' on' : '') + '" data-act="proj" data-v="' + f + '">' + f + '</button>';
      }).join('') + '</div><div id="proj-tbl">' + projTable() + '</div>' +
      '<p class="hint" style="margin-top:6px">담당자는 Notion 프로젝트 DB 표기이며 NOTEUM 담당 현황의 확정값이 아닙니다.</p></div>' +
      '<div class="section"><h3>회의·프로젝트 타임라인</h3>' +
      '<div class="gapbox"><b>' + D.meta.lastMeeting + ' 이후 회의·프로젝트 기록이 없습니다.</b> 그 사이의 변동은 반영하지 못했습니다. 최근 회의 내용을 받으면 현황을 갱신합니다(10장 11번).</div>' +
      '<ul class="tl">' + D.timeline.map(function (t) {
        return '<li><div class="d">' + esc(t.d) + '</div><div><b>' + esc(t.t) + '</b> ' + badge(t.b) + '</div>' +
          (t.n ? '<div class="n">' + esc(t.n) + '</div>' : '') + '</li>';
      }).join('') + '</ul></div>';
  }

  /* ───────── 탭 2 ───────── */
  function exprRows() {
    var q = ui.exprQ.trim().toLowerCase();
    return D.expressions.filter(function (e) {
      if (ui.exprSt !== 'all' && e.st !== ui.exprSt) return false;
      if (ui.exprScope !== '전체' && e.scope !== ui.exprScope && e.scope !== '공통') return false;
      if (q && (e.t + ' ' + e.why + ' ' + e.alt + ' ' + (e.cond || '')).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
  }
  function exprTable() {
    var rows = exprRows();
    if (!rows.length) return '<div class="empty">조건에 맞는 표현이 없습니다.</div>';
    return table(['표현', '상태', '대상', '이유', '대체 표현 · 조건'], rows.map(function (e) {
      var last = e.st === 'use' ? '<span class="hint">조건:</span> ' + esc(e.cond) : esc(e.alt);
      return '<tr><td><b>' + esc(e.t) + '</b></td><td>' + stBadge(e.st) + '</td><td>' + esc(e.scope) + '</td><td>' + esc(e.why) + '</td><td>' + last + '</td></tr>';
    }));
  }
  function overview() {
    var by = function (st) { return D.expressions.filter(function (e) { return e.st === st; }); };
    var col = function (st, title) {
      return '<div class="card"><h3>' + title + ' <span class="hint">' + by(st).length + '</span></h3><ul style="margin:10px 0 0;padding-left:18px;font-size:13.5px">' +
        by(st).map(function (e) { return '<li>' + esc(e.t) + '</li>'; }).join('') + '</ul></div>';
    };
    return '<div class="grid g3">' + col('ban', badge('ban') + ' 쓰지 않는다') + col('verify', badge('verify') + ' 근거 전 보류') + col('use', useLabel + ' 조건 안에서') + '</div>';
  }
  function checkView() {
    var checks = store.get('kl.checks', {});
    var total = 0, done = 0;
    var groups = D.checklist.map(function (g, gi) {
      return '<div class="check-group"><h4>' + esc(g.g) + '</h4>' + g.items.map(function (t, ii) {
        var id = gi + '-' + ii; total++; if (checks[id]) done++;
        return '<label class="ck"><input type="checkbox" data-act="ck" data-id="' + id + '"' + (checks[id] ? ' checked' : '') + '><span>' + esc(t) + '</span></label>';
      }).join('') + '</div>';
    }).join('');
    var pct = total ? Math.round(done / total * 100) : 0;
    return '<div class="card"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center"><h3>대외 콘텐츠 발행 전 체크리스트</h3>' +
      '<button class="btn" data-act="ckreset">전체 해제</button></div>' +
      '<div class="prog"><i style="width:' + pct + '%"></i></div>' +
      '<div class="verdict" id="ck-verdict">' + (done === total ? '모든 항목을 확인했습니다. 게시는 담당자 승인 후에 합니다.' : '확인 ' + done + ' / ' + total + ' · 남은 항목이 있으면 게시하지 않습니다.') + '</div>' +
      '<div style="margin-top:12px">' + groups + '</div>' +
      '<div class="warn">이 체크리스트는 내부 점검용이며 화장품 표시·광고에 대한 법률 판단이 아닙니다. 가능 여부가 애매하면 담당자와 브랜드 측 RA·법무 확인으로 넘기세요.</div></div>';
  }
  function viewLegal() {
    var scopes = ['전체', '힐링밤', '선크림'];
    return head('법적·표현 가이드라인', '컨텍스트 8장 기준. 대체 표현을 확정하기 전에는 [검증 필요] 표현을 사실로 쓰지 않습니다.') +
      overview() +
      '<div class="section"><h3>금지·주의 표현 검색</h3><div class="toolbar">' +
      '<input type="search" id="expr-q" placeholder="표현 검색 (예: 붓기, 4시간, 병원)" value="' + esc(ui.exprQ) + '" aria-label="표현 검색">' +
      '<select id="expr-scope" aria-label="대상 제품">' + scopes.map(function (s) {
        return '<option' + (ui.exprScope === s ? ' selected' : '') + '>' + s + '</option>';
      }).join('') + '</select></div>' +
      '<div class="chips" style="margin-bottom:12px">' + [['all', '전체'], ['ban', '사용 금지'], ['verify', '검증 필요'], ['use', '사용 가능(조건부)']].map(function (f) {
        return '<button class="chip' + (ui.exprSt === f[0] ? ' on' : '') + '" data-act="exprst" data-v="' + f[0] + '">' + f[1] + '</button>';
      }).join('') + '</div><div id="expr-tbl">' + exprTable() + '</div>' +
      '<p class="hint" style="margin-top:6px">"사용 가능(조건부)"는 컨텍스트의 5단계 배지가 아니라 이 화면에서 쓰는 라벨입니다. 조건을 지킬 때만 씁니다.</p></div>' +
      '<div class="section"><h3>가이드 문구를 안전하게 바꾸는 예 <span class="hint">초안, 담당자 확인 필요</span></h3>' +
      table(['노션 가이드 원문 (쓰지 않음)', '위험', '바꾼 방향'], D.conversions.map(function (c) {
        return '<tr><td><s style="color:var(--ban)">' + esc(c.before) + '</s></td><td>' + esc(c.risk) + '</td><td>' + esc(c.after) + '</td></tr>';
      })) + '</div>' +
      '<div class="section">' + checkView() + '</div>';
  }

  /* ───────── 탭 3 ───────── */
  var snap = function () { return '<div class="note">관측 스냅샷 · 기준일 ' + D.meta.snapshot + ' · 공개 판매 페이지 기준이며 쿠폰·프로모션·국가가 달라 정가 직접 비교가 아닙니다. 내부 분석 전용이라 브랜드명은 일부 가렸습니다.</div>'; };
  function insightCards(idx) {
    return '<div class="grid g2">' + idx.map(function (i) {
      var x = D.insights[i];
      return '<div class="card"><h4>' + esc(x.t) + ' ' + badge(x.b) + '</h4><p style="margin:6px 0 0;font-size:13.5px;color:var(--ink2)">' + esc(x.d) + '</p></div>';
    }).join('') + '</div>';
  }
  function compBalm() {
    var order = ['직접', '대체', '인접'];
    var rows = order.reduce(function (a, ty) {
      return a.concat(D.compBalm.filter(function (c) { return c.ty === ty; }));
    }, []);
    var own = '<tr style="background:var(--green-l)"><td><b>우리</b></td><td><b>닥터 칸나 랩</b></td><td>3분 온열 릴렉스 온열 힐링밤 21g</td><td>쿠팡 52,110원 ' + badge('verify') + '</td><td>카테고리 정의 전 (바디 릴렉싱 스틱 vs 멀티밤)</td></tr>';
    return snap() + '<div style="height:12px"></div>' +
      '<h3 style="margin-bottom:8px">밤 카테고리</h3>' +
      table(['구분', '브랜드', '제품', '가격 관측', '메시지·차별축'], [own].concat(rows.map(function (c) {
        return '<tr><td><span class="tag">' + c.ty + '</span></td><td>' + esc(c.br) + '</td><td>' + esc(c.p) + '</td><td>' + esc(c.pr) + '</td><td>' + esc(c.msg) + '</td></tr>';
      }))) +
      '<div class="section"><h3>기기형 셀프 마사지 대체재 <span class="hint">웹 조회 ' + D.meta.subDate + '</span></h3>' +
      table(['브랜드', '제품', '가격 관측', '비고'], D.compSub.map(function (c) {
        return '<tr><td>' + esc(c.br) + '</td><td>' + esc(c.p) + '</td><td>' + esc(c.pr) + '</td><td>' + esc(c.msg) + '</td></tr>';
      })) + '</div>' +
      '<div class="section"><h3>포지셔닝 비교 ' + badge('hyp') + '</h3>' +
      table(['비교 축', '멀티밤 시장에 연결', '바디 릴렉싱 스틱으로 정의'], [
        '<tr><td><b>같이 비교되는 제품</b></td><td>멀티밤 직접 경쟁 4종 (관측가 6,800 ~ 42,000원)</td><td>기기형 셀프 마사지 도구 (관측가 10,900 ~ 51,900원)</td></tr>',
        '<tr><td><b>시장의 메시지 축</b></td><td>장벽·진정·보습, 주름·미백·탄력, 광채</td><td>셀프 마사지 도구. 상품 페이지에 치료 목적 사용 금지 안내가 있음</td></tr>',
        '<tr><td><b>생기는 문제</b></td><td>같은 선반에 두면 메시지가 어긋남</td><td>힐링밤 관측가(52,110원)가 도구의 상단 가격대와 비슷해 가격 정당화 논리가 필요함</td></tr>',
        '<tr><td><b>공통 주의</b></td><td colspan="2">어느 쪽이든 치료·통증 효능으로 읽히는 표현은 피한다. 결정은 브랜드 측과 먼저 해야 함</td></tr>'
      ]) + '</div>' +
      '<div class="section"><h3>시사점</h3>' + insightCards([0, 1, 4]) + '</div>' +
      '<div class="section"><h3>헴프 카테고리 참고 <span class="hint">현황 미확인 · 모니터링 대상</span></h3><div class="card"><ul style="margin:0;padding-left:18px;font-size:13.5px">' +
      D.hempRef.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div></div>';
  }
  function compSun() {
    var own = '<tr style="background:var(--green-l)"><td><b>닥터 칸나 랩</b></td><td>크림 선크림 <span class="hint">(자사몰 표기: 닥터칸나랩 햄프씨드 크림 선크림)</span></td><td>50ml (쿠팡 표기)</td><td>자사몰 판매가 21,900원 (2026-12-10) ' + badge('ok') + ' · 쿠팡 검색 결과 22,410원 (2026-11-07) ' + badge('verify') + '</td><td>소구 후보: 눈시림·밀착감, 진정·장벽 케어 ' + badge('verify') + '</td></tr>';
    return snap() + '<div style="height:12px"></div>' +
      table(['브랜드', '제품', '용량 표기', '가격 관측', '메시지·차별축'], [own].concat(D.compSun.map(function (c) {
        return '<tr><td>' + esc(c.br) + '</td><td>' + esc(c.p) + '</td><td>' + esc(c.vol) + '</td><td>' + esc(c.pr) + '</td><td>' + esc(c.msg) + '</td></tr>';
      }))) +
      '<p class="hint" style="margin-top:6px">비교군 8종 중 50ml 표기가 확인된 것은 1종, 90g이 1종이고 나머지는 용량 미확인입니다. 해외 판매처 가격은 달러 표기 그대로이며 환산·단위가격 계산은 하지 않았습니다.</p>' +
      '<div class="section"><h3>시사점</h3>' + insightCards([2, 3]) + '</div>';
  }
  function compGongu() {
    var g = D.gonguPattern;
    return '<div class="grid g2"><div class="card"><h3>공구 콘텐츠 시장 패턴 ' + badge('hyp') + '</h3>' +
      '<div class="chips" style="margin:10px 0">' + g.pattern.map(function (p) { return '<span class="tag">' + esc(p) + '</span>'; }).join('') + '</div>' +
      '<p style="font-size:13.5px;color:var(--ink2);margin:0">' + esc(g.note) + '</p></div>' +
      '<div class="card"><h3>닥터 칸나 랩 차별화 방향 ' + badge('hyp') + '</h3><ul style="margin:10px 0 0;padding-left:18px;font-size:13.5px">' +
      g.diff.map(function (d) { return '<li style="margin-bottom:8px"><b>' + esc(d.t) + '</b><br>' + esc(d.d) + '</li>'; }).join('') + '</ul></div></div>' +
      '<div class="warn" style="margin-top:14px">차별화 방향은 모두 검증 전 가설입니다. 근거 자료(10장 1~3번)가 오기 전에는 "근거 중심" 콘텐츠도 실사용 데모와 정보형 질문 수준으로만 만듭니다.</div>';
  }
  function viewComp() {
    var subs = [['balm', '힐링밤 · 밤·대체재'], ['sun', '크림 선크림'], ['gongu', '공구 패턴·차별화']];
    var body = ui.compSub === 'balm' ? compBalm() : ui.compSub === 'sun' ? compSun() : compGongu();
    return head('경쟁사 분석', '컨텍스트 5장 기준 · 내부 분석 전용. 경쟁사 가격은 관측 스냅샷이며 대외 글에는 쓰지 않습니다.') +
      '<div class="sub">' + subs.map(function (s) {
        return '<button class="chip' + (ui.compSub === s[0] ? ' on' : '') + '" data-act="compsub" data-v="' + s[0] + '">' + s[1] + '</button>';
      }).join('') + '</div>' + body;
  }

  /* ───────── 탭 4 ───────── */
  function boardHtml() {
    var cards = store.get('kl.board', []);
    return '<div class="board">' + D.stages.map(function (s, si) {
      var list = cards.filter(function (c) { return c.stage === si; });
      return '<div class="lane"><h4>' + esc(s) + '<span>' + list.length + '</span></h4>' + (list.map(function (c) {
        return '<div class="pcard"><b>' + esc(c.name) + '</b><div class="meta"><span class="tag">등급 ' + esc(c.grade) + '</span><span class="tag">' + esc(c.product) + '</span>' +
          (c.conflict === '확인 필요' ? '<span class="badge b-verify">이해충돌 확인 필요</span>' : c.conflict === '확인 완료' ? '<span class="badge b-ok">이해충돌 확인 완료</span>' : '') + '</div>' +
          (c.note ? '<div class="hint">' + esc(c.note) + '</div>' : '') +
          '<div class="acts"><button class="btn sm" data-act="bmove" data-id="' + c.id + '" data-d="-1" ' + (si === 0 ? 'disabled' : '') + '>←</button>' +
          '<button class="btn sm" data-act="bmove" data-id="' + c.id + '" data-d="1" ' + (si === D.stages.length - 1 ? 'disabled' : '') + '>→</button>' +
          '<button class="btn sm" data-act="bdel" data-id="' + c.id + '">삭제</button></div></div>';
      }).join('') || '<div class="empty">비어 있음</div>') + '</div>';
    }).join('') + '</div>';
  }
  function viewSeed() {
    var g = D.guongu;
    var bans = D.expressions.filter(function (e) { return e.st === 'ban'; });
    return head('인플루언서 시딩·공구', '컨텍스트 6-4·6-6 기준. 시트의 "진행여부"가 비어 있어 보드는 빈 상태로 시작합니다. 직접 입력하세요.') +
      '<div class="section" style="margin-top:0"><h3>시딩·협찬·공구 트래킹 보드</h3>' +
      '<div class="note" style="margin-bottom:10px">원본 인플루언서 리스트는 구글 시트(4개 탭)에 있습니다. 시트의 "진행여부" 칸은 아직 비어 있어, 제안·진행 현황은 이 보드나 시트에 직접 기록해야 합니다(업무 관리 → 데이터 연결 현황).</div>' +
      '<div class="warn">계정 표시명과 단계만 입력하세요. 연락처, 수수료·단가, 정산 금액, 개인정보는 입력하지 않습니다. 판매력 검증이 아니라 근거 유형 기준의 등급입니다.</div>' +
      '<div class="form"><label>계정 표시명<input id="b-name" maxlength="40" placeholder="예: @account"></label>' +
      '<label>등급<select id="b-grade"><option>A</option><option>B</option><option>C</option></select></label>' +
      '<label>맞춤 상품<select id="b-prod"><option>힐링밤</option><option>선크림</option><option>공통</option></select></label>' +
      '<label>이해충돌<select id="b-conf"><option>해당 없음</option><option>확인 필요</option><option>확인 완료</option></select></label>' +
      '<label>단계<select id="b-stage">' + D.stages.map(function (s, i) { return '<option value="' + i + '">' + s + '</option>'; }).join('') + '</select></label>' +
      '<label class="wide">메모<input id="b-note" maxlength="80" placeholder="예: 자체 스킨케어 브랜드 운영 여부 확인"></label>' +
      '<button class="btn pri" data-act="badd">보드에 추가</button></div>' +
      '<div id="board">' + boardHtml() + '</div>' +
      '<div style="margin-top:14px">' + table(['등급', '기준'], D.grades.map(function (x) {
        return '<tr><td><b>' + x.g + '</b></td><td>' + esc(x.d) + '</td></tr>';
      })) + '</div></div>' +
      '<div class="section"><h3>하이츄 셀러 공구 레퍼런스 <span class="badge b-int">내부 참고용</span></h3><div class="grid g2">' +
      '<div class="card"><table class="kv"><tr><th>기간</th><td>' + esc(g.period) + '</td></tr><tr><th>범위</th><td>' + esc(g.scope) + '</td></tr><tr><th>결과</th><td>' + esc(g.result) + ' ' + badge('claim') + '</td></tr></table>' +
      '<h4 style="margin-top:12px">참고 포맷 4종</h4><div class="chips" style="margin-top:6px">' + g.formats.map(function (f) { return '<span class="tag">' + esc(f) + '</span>'; }).join('') + '</div></div>' +
      '<div class="card"><h4>이 레퍼런스를 쓸 때</h4><ul style="margin:8px 0 0;padding-left:18px;font-size:13.5px">' + g.rules.map(function (r) { return '<li style="margin-bottom:6px">' + esc(r) + '</li>'; }).join('') + '</ul></div></div></div>' +
      '<div class="section"><h3>시딩 가이드라인</h3><div class="chips" style="margin-bottom:12px">' + D.flow.map(function (f, i) {
        return '<span class="tag" style="padding:6px 12px"><b>' + (i + 1) + '. ' + esc(f.t) + '</b> · ' + esc(f.d) + '</span>';
      }).join('') + badge('hyp') + '</div>' +
      '<div class="grid g2"><div class="card"><h4>제안·협찬 규칙</h4><ul style="margin:8px 0 0;padding-left:18px;font-size:13.5px">' +
      D.seedRules.map(function (r) { return '<li style="margin-bottom:6px">' + esc(r) + '</li>'; }).join('') + '</ul>' +
      '<h4 style="margin-top:12px">타깃별 제안 메일 템플릿 5종</h4><div class="chips" style="margin-top:6px">' + D.templates.map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('') + '</div></div>' +
      '<div class="card"><h4>광고 표기 필수</h4><p style="font-size:13.5px;margin:8px 0">공동구매, 협찬, 체험단, 대가가 오가는 리뷰는 모든 게시물에 광고 표기를 넣습니다. 최종 문구는 브랜드와 담당자가 확인합니다.</p>' +
      '<h4>시딩 전달 시 금지어 안내 ' + badge('ban') + '</h4><ul style="margin:8px 0 0;padding-left:18px;font-size:13.5px">' +
      bans.map(function (e) { return '<li>' + esc(e.t) + '</li>'; }).join('') + '</ul>' +
      '<p class="hint" style="margin-top:8px">근거 전 보류 표현은 법적·표현 가이드 탭에서 확인하세요.</p></div></div></div>';
  }

  /* ───────── 탭 5 ───────── */
  function allItems() {
    var resolved = store.get('kl.resolved', {});
    var a = D.openItems.map(function (i) { return { key: 'n' + i.n, no: i.n, t: i.t, o: i.o, b: '', done: !!resolved['n' + i.n] }; });
    var p = D.patches.map(function (i) { return { key: i.n, no: i.n, t: i.t, o: '승인 전 패치', b: i.b, done: !!resolved[i.n] }; });
    return a.concat(p);
  }
  function itemTable() {
    var q = ui.itemQ.trim().toLowerCase();
    var rows = allItems().filter(function (i) {
      if (ui.itemF === 'open' && i.done) return false;
      if (ui.itemF === 'done' && !i.done) return false;
      if (q && (i.no + ' ' + i.t + ' ' + i.o).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    if (!rows.length) return '<div class="empty">조건에 맞는 항목이 없습니다.</div>';
    return table(['해결', '번호', '내용', '확인 담당(제안)'], rows.map(function (i) {
      return '<tr class="' + (i.done ? 'gone' : '') + '"><td><input type="checkbox" data-act="resolve" data-k="' + i.key + '"' + (i.done ? ' checked' : '') + ' aria-label="해결 표시"></td>' +
        '<td>' + esc(i.no) + '</td><td>' + esc(i.t) + ' ' + badge(i.b) + '</td><td>' + esc(i.o) + '</td></tr>';
    }));
  }
  function wkItems() {
    var all = allItems();
    var open = all.filter(function (i) { return !i.done; }).length;
    return '<div class="note">컨텍스트 기준(' + D.meta.ctxDate + ') 10장 24건과 2026-12-10 패치 제안 7건(25~31번)은 모두 미해결입니다. 아래 체크는 이 브라우저의 임시 표시이며, 정식 반영은 갱신 패치 → 승인자 확인 → 컨텍스트 파일 교체 순서로 합니다. "P-" 항목은 승인 전 소개서 패치에서 온 것입니다.</div>' +
      '<div class="toolbar" style="margin-top:12px"><input type="search" id="item-q" placeholder="항목 검색 (예: 성적서, 쿠팡)" value="' + esc(ui.itemQ) + '" aria-label="항목 검색">' +
      '<span class="hint" id="item-count">미해결 ' + open + ' / 전체 ' + all.length + '</span></div>' +
      '<div class="chips" style="margin-bottom:12px">' + [['all', '전체'], ['open', '미해결'], ['done', '해결']].map(function (f) {
        return '<button class="chip' + (ui.itemF === f[0] ? ' on' : '') + '" data-act="itemf" data-v="' + f[0] + '">' + f[1] + '</button>';
      }).join('') + '</div><div id="item-tbl">' + itemTable() + '</div>';
  }
  function wkAgenda() {
    var resolved = store.get('kl.resolved', {});
    var byNo = {}; D.openItems.forEach(function (i) { byNo[i.n] = i; });
    return '<div class="note">정기 미팅: 매주 화요일 Zoom (2026-10-13까지 확인됨, 이후 미확인). 아래 안건은 미해결 항목에서 묶은 <b>제안안</b>이며 확정 안건이 아닙니다.</div><div style="height:12px"></div>' +
      '<div class="grid g2">' + D.agenda.map(function (g) {
        var left = g.ns.filter(function (n) { return !resolved['n' + n]; });
        return '<div class="card ag"><h4>' + esc(g.g) + ' <span class="hint">미해결 ' + left.length + '/' + g.ns.length + '</span></h4><p class="hint" style="margin:2px 0 6px">' + esc(g.note) + '</p><ul>' +
          g.ns.map(function (n) {
            return '<li style="' + (resolved['n' + n] ? 'text-decoration:line-through;opacity:.55' : '') + '">' + n + '번 · ' + esc(byNo[n].t) + '</li>';
          }).join('') + '</ul></div>';
      }).join('') + '</div>' +
      '<div class="warn" style="margin-top:12px">10/13 이후 회의 결정 사항은 컨텍스트에 없습니다. 회의 후 내용을 받으면 현황과 이 안건을 갱신합니다(10장 11번).</div>';
  }
  function bars(list) {
    var mx = Math.max.apply(null, list.map(function (x) { return x.v; }));
    return list.map(function (x) {
      return '<div class="bar"><span class="k">' + esc(x.k) + '</span><span class="t"><i style="width:' + Math.max(2, Math.round(x.v / mx * 100)) + '%"></i></span><span class="v">' + x.v.toLocaleString('ko-KR') + '</span></div>';
    }).join('');
  }
  function wkKw() {
    return '<div class="grid g2"><div class="card"><h3>힐링밤 키워드 <span class="hint">조사일 2026-09-30 · 월 합계 검색량</span></h3><div style="margin-top:8px">' + bars(D.kwBalm) + '</div>' +
      '<p class="hint" style="margin-top:8px">"힐링밤" 자체 검색량이 낮아 브랜드명 검색은 아직 작습니다. 시트 상위 2행(합계 14,460 / 5,580)은 키워드 이름이 비어 있어 제외했습니다(10장 23번). ' + badge('ok') + '</p></div>' +
      '<div class="card"><h3>선크림 키워드 <span class="hint">조사일 2026-07-01 · 월 합계 검색량</span></h3><div style="margin-top:8px">' + bars(D.kwSun) + '</div>' +
      '<p class="hint" style="margin-top:8px">검색량은 시트 값이며 변동하는 스냅샷입니다. ' + badge('ok') + '</p></div></div>' +
      '<div class="card" style="margin-top:16px"><h3>효능으로 오인되기 쉬운 키워드 ' + badge('verify') + '</h3><div style="margin-top:8px">' + bars(D.kwCaution) + '</div>' +
      '<p style="font-size:13.5px;margin:8px 0 0">키워드로 쓰는 것과 제품이 그 효능을 가졌다고 주장하는 것은 다릅니다. 시험 자료 전에는 제목·본문에 효능 주장으로 쓰지 않고, 마킹 전에 담당자 확인을 받습니다.</p></div>' +
      '<div class="warn" style="margin-top:12px">바이럴 업무기록(카페·블로그·당근)은 시트에 실행 기록이 없습니다. 카페 조사 1건(2026-06-22)만 있습니다(10장 23번).</div>';
  }
  function calTable() {
    var cal = store.get('kl.cal', []);
    if (!cal.length) return '<div class="empty">입력된 일정이 없습니다. 컨텍스트에는 콘텐츠 일정이 없어 비워 두었습니다.</div>';
    return table(['날짜', '제품', '채널', '주제·소구', '단계', ''], cal.slice().sort(function (a, b) { return (a.date || '9').localeCompare(b.date || '9'); }).map(function (c) {
      return '<tr><td>' + esc(c.date || '미정') + '</td><td>' + esc(c.product) + '</td><td>' + esc(c.channel) + '</td><td>' + esc(c.topic) + '</td><td><span class="tag">' + esc(c.status) + '</span></td>' +
        '<td><button class="btn sm" data-act="caldel" data-id="' + c.id + '">삭제</button></td></tr>';
    }));
  }
  function wkCal() {
    return '<div class="grid g2" style="margin-bottom:14px">' + D.seasons.map(function (s) {
      return '<div class="card"><h4>' + esc(s.p) + ' ' + badge(s.b) + '</h4><p style="margin:6px 0 0;font-size:13.5px">' + esc(s.t) + '</p></div>';
    }).join('') + '</div>' +
      '<div class="warn">소구는 법적·표현 가이드의 "사용 가능(조건부)"만 씁니다. 게시는 담당자 승인 후에 합니다.</div>' +
      '<div class="form"><label>날짜<input type="date" id="c-date"></label>' +
      '<label>제품<select id="c-prod"><option>힐링밤</option><option>선크림</option><option>공통</option></select></label>' +
      '<label>채널<select id="c-chan"><option>인스타그램</option><option>유튜브</option><option>틱톡</option><option>네이버 블로그</option><option>네이버 클립</option><option>기타</option></select></label>' +
      '<label>단계<select id="c-st"><option>기획</option><option>제작</option><option>담당자 검수</option><option>게시 예정</option></select></label>' +
      '<label class="wide">주제·소구<input id="c-topic" maxlength="80" placeholder="예: 퇴근 후 루틴, 손에 안 묻는 스틱"></label>' +
      '<button class="btn pri" data-act="caladd">일정 추가</button></div><div id="cal-tbl">' + calTable() + '</div>';
  }
  function wkLog() {
    return '<h3 style="margin-bottom:8px">변경 이력 (11장)</h3>' + table(['버전', '날짜', '변경 내용', '승인'], D.changeLog.map(function (c) {
      return '<tr><td><b>' + esc(c.v) + '</b></td><td>' + esc(c.d) + '</td><td>' + esc(c.c) + '</td><td><span class="tag">' + esc(c.a) + '</span></td></tr>';
    })) +
      '<h3 style="margin:22px 0 8px">학습 로그</h3>' + table(['날짜', '분류', '내용', '상태'], D.learnLog.map(function (c) {
        return '<tr><td>' + esc(c.d) + '</td><td>' + esc(c.c) + '</td><td>' + esc(c.t) + '</td><td><span class="tag">' + esc(c.s) + '</span></td></tr>';
      })) +
      '<h3 style="margin:22px 0 8px">콘텐츠 성과 기록</h3><div class="empty">비어 있습니다. 실제 값(조회, 유지율, 저장, 공유, 문의·클릭, 구매 전환)이 들어오면 채웁니다. 없는 수치는 만들지 않습니다.</div>';
  }
  function wkSync() {
    return '<div class="note">이 사이트는 정적 페이지라 Notion·구글 시트와 실시간으로 이어지지 않습니다. 대신 Claude가 원본을 읽어 이 화면의 데이터(data.js)를 갱신하고, 아래에 조회 기준일을 남깁니다. 갱신하려면 "Notion·시트 다시 확인해서 반영해줘"라고 요청하세요.</div><div style="height:12px"></div>' +
      table(['원본', '상태', '확인한 내용', '조회일'], D.sync.map(function (x) {
        return '<tr><td><b>' + esc(x.n) + '</b></td><td><span class="badge b-ok">' + esc(x.st) + '</span></td><td>' + esc(x.r) + '</td><td>' + esc(x.d) + '</td></tr>';
      })) +
      '<div class="warn" style="margin-top:12px">인플루언서 계정별 정보(ID, 팔로워, 공구 이력, 등급)는 이 사이트가 공개 주소라 싣지 않았습니다. 계정별 내용은 구글 시트에서 보세요. 계정 정보·장부·계약서 페이지는 열지 않았습니다.</div>';
  }
  function wkNaming() {
    var N = D.naming;
    return '<div class="note">제품명 기준일 ' + esc(N.d) + '. 자동화·검색·문구 작업에서 아래 기준을 쓰세요.</div><div style="height:12px"></div>' +
      '<div class="card"><h3>제품명 기준</h3><table class="tbl"><tbody>' +
      '<tr><td><b>통일 표기</b></td><td>' + esc(N.canonical) + ' <span class="badge b-ok">확인됨</span></td></tr>' +
      '<tr><td><b>자사몰 정식명</b></td><td>' + esc(N.official) + '</td></tr>' +
      '<tr><td><b>더 쓰지 않는 표기</b></td><td>' + N.retired.map(esc).join(' · ') + '</td></tr>' +
      '</tbody></table></div><div style="height:12px"></div>' +
      '<h4>Notion에서 바꾼 곳</h4>' + table(['페이지', '바꾼 내용'], N.notion.map(function (x) { return '<tr><td>' + esc(x.p) + '</td><td>' + esc(x.c) + '</td></tr>'; })) +
      '<div style="height:12px"></div><h4>일부러 그대로 둔 곳</h4>' + table(['항목', '이유'], N.keep.map(function (x) { return '<tr><td>' + esc(x.t) + '</td><td>' + esc(x.n) + '</td></tr>'; })) +
      '<div style="height:12px"></div><h4>확인 후 바꿀 곳</h4>' + table(['항목', '이유'], N.unchanged.map(function (x) { return '<tr><td>' + esc(x.p) + '</td><td>' + esc(x.c) + '</td></tr>'; }));
  }
  function viewWork() {
    var subs = [['items', '확인 필요 목록'], ['agenda', '화요일 미팅 안건'], ['kw', '키워드 현황'], ['cal', '콘텐츠 캘린더'], ['log', '변경 이력'], ['sync', '데이터 연결 현황'], ['naming', '명칭 기준']];
    var body = { items: wkItems, agenda: wkAgenda, kw: wkKw, cal: wkCal, log: wkLog, sync: wkSync, naming: wkNaming }[ui.workSub]();
    return head('업무 관리 · 확인 필요 목록', '컨텍스트 6·10·11장 기준. 브랜드 측 답변과 근거 자료를 받아야 닫히는 항목입니다.') +
      '<div class="sub">' + subs.map(function (s) {
        return '<button class="chip' + (ui.workSub === s[0] ? ' on' : '') + '" data-act="worksub" data-v="' + s[0] + '">' + s[1] + '</button>';
      }).join('') + '</div>' + body;
  }

  /* ───────── 탭 6 ───────── */
  function viewRoad() {
    return head('브랜드 발전 방향 · 전략 로드맵', '컨텍스트 3·4장과 6-6 기준. 모두 ' + '검증 전 가설이며 일정은 정해지지 않았습니다.') +
      '<div class="note">로드맵 전체가 ' + badge('hyp') + '입니다. 각 칸의 괄호 번호는 먼저 닫혀야 하는 10장 확인 필요 항목입니다.</div><div style="height:14px"></div>' +
      '<div class="road">' + D.roadmap.map(function (c) {
        return '<div class="card"><h3>' + esc(c.h) + '<small>' + esc(c.sub) + '</small></h3><ul>' + c.items.map(function (i) {
          return '<li><b>' + esc(i.t) + '</b><span>' + esc(i.d) + '</span></li>';
        }).join('') + '</ul></div>';
      }).join('') + '</div>' +
      '<div class="section"><h3>타깃 페르소나별 소구 포인트 ' + badge('hyp') + '</h3>' +
      table(['제품', '후보 타깃', '동기', '구매 장벽', '콘텐츠 방향'], D.personas.map(function (p) {
        return '<tr><td><span class="tag">' + esc(p.p) + '</span></td><td><b>' + esc(p.who) + '</b></td><td>' + esc(p.why) + '</td><td>' + esc(p.barrier) + '</td><td>' + esc(p.dir) + '</td></tr>';
      })) +
      '<p class="hint" style="margin-top:6px">연령별 구매율, 가격 탄력성, 공구 구매 가능성은 자체 고객 데이터가 없어 수치로 쓰지 않습니다.</p></div>';
  }

  /* ───────── 탭: 시딩·공구 가이드 · 브리프 ───────── */
  function prodName(id) {
    var p = D.products.filter(function (x) { return x.id === id; })[0];
    return p ? p.name : id;
  }
  function stItem(st) { return st === 'ban' ? 'ban' : st === 'verify' ? 'verify' : ''; }
  // 공통 + (상품) + (시딩/공구) 항목을 한 번에 만든다. 같은 key는 상품 쪽이 우선.
  function compose(mode, pid, purpose) {
    var G = D.guide, C = G.common, P = mode === 'prod' ? G.products[pid] : null;
    var ov = P ? (P.override || {}) : {};
    var S = [];
    S.push({ key: 'tone', h: '브랜드 톤', items: [{ t: C.tone.t, b: C.tone.b }] });
    S.push({
      key: 'ban', h: '공통 금지 표현', items: D.expressions.filter(function (e) { return e.scope === '공통' && e.st === 'ban'; })
        .map(function (e) { return { t: e.t, b: 'ban', alt: e.alt }; })
    });
    function rule(key) {
      var c = C[key];
      if (ov[key]) return { key: key, h: c.h, items: ov[key].items.map(function (i) { return { t: i.t, b: i.b, src: 'prod' }; }) };
      var items = key === 'absolute'
        ? [{ t: c.items.map(function (i) { return i.t; }).join(' · '), b: 'ban', alt: c.alt }]
        : c.items.map(function (i) { return { t: i.t, b: i.b }; });
      return { key: key, h: c.h, items: items };
    }
    ['absolute', 'numbers', 'ad', 'tags'].forEach(function (k) { S.push(rule(k)); });
    if (!P) return S;
    var tag = function (arr) { return arr.map(function (i) { return { t: i.t, b: i.b, src: 'prod' }; }); };
    var g = function (grp, o) { o.grp = grp; return o; };
    var R = P.reels;
    if (R) {
      [['r-head', '릴스 · 제품 표기', R.head], ['r-must', '릴스 · 필수 문구 (토씨까지 그대로)', R.must], ['r-hook', '릴스 · 인트로 후킹 5안 (0~5초, 하나만 선택)', R.hooks],
       ['r-flow', '릴스 · 구성 (45~60초)', R.flow], ['r-need', '릴스 · 모든 영상 필수 요소', R.need], ['r-free', '릴스 · 자유롭게 바꿔도 되는 것', R.free],
       ['r-tags', '릴스 · 해시태그', R.tags], ['r-caut', '릴스 · 주의사항', R.caution], ['r-sub', '릴스 · 제출', R.submit]].forEach(function (x) {
        if (x[2] && x[2].length) S.push(g('reels', { key: x[0], h: x[1], items: tag(x[2]) }));
      });
    }
    if (purpose === 'seed' || purpose === 'both') {
      S.push(g('seed', { key: 'p-scene', h: '시딩 · 사용 장면', items: tag(P.seed.scenes) }));
      S.push(g('seed', { key: 'p-review', h: '시딩 · 후기·체감 표현', items: tag(P.seed.review) }));
      S.push(g('seed', { key: 'p-ad', h: '시딩 · 광고 표기', items: [{ t: '위 "광고 표기" 규칙을 그대로 적용한다 (모든 게시물에 광고 표기, 클린본·2차 활용 동의 여부는 조건 칸에서 확인)', b: 'ok', src: 'prod' }] }));
    }
    if (purpose === 'gonggu' || purpose === 'both') {
      S.push(g('gonggu', { key: 'p-price', h: '공구 · 가격·할인율', items: tag(P.gonggu.price) }));
      S.push(g('gonggu', { key: 'p-link', h: '공구 · 판매 링크', items: [{ t: P.gonggu.linkNote.t, b: P.gonggu.linkNote.b, src: 'prod', link: P.link }] }));
    }
    var prod = D.products.filter(function (x) { return x.id === pid; })[0] || { usable: [], hold: [] };
    var ex = D.expressions.filter(function (e) { return e.scope === P.scope; });
    var seen = {};
    var sk = function (t) { return String(t).replace(/[^가-힣A-Za-z0-9]/g, '').slice(0, 8); };
    function add(arr, it) { var k = sk(it.t); if (!seen[it.t] && !seen['k:' + k]) { seen[it.t] = 1; seen['k:' + k] = 1; arr.push(it); } }
    var use = [], hold = [], ban = [];
    prod.usable.forEach(function (u) { add(use, { t: u.t + (u.note ? ' — ' + u.note : ''), b: '', st: 'use', src: 'prod' }); seen[u.t] = 1; seen['k:' + sk(u.t)] = 1; });
    ex.filter(function (e) { return e.st === 'use'; }).forEach(function (e) { if (!seen[e.t]) add(use, { t: e.t, st: 'use', src: 'prod', note: e.cond ? '조건: ' + e.cond : '' }); });
    prod.hold.forEach(function (h) { (h.b === 'ban' ? ban : hold).push({ t: h.t, b: h.b, src: 'prod' }); seen[h.t] = 1; seen['k:' + sk(h.t)] = 1; });
    ex.filter(function (e) { return e.st !== 'use'; }).forEach(function (e) { add(e.st === 'ban' ? ban : hold, { t: e.t, b: stItem(e.st), alt: e.alt, src: 'prod' }); });
    var gx = purpose === 'both' ? 'expr' : undefined;
    S.push({ key: 'x-use', grp: gx, h: '사용 가능 표현 (조건부)', items: use, use: true });
    S.push({ key: 'x-hold', grp: gx, h: '보류 표현 (근거 확인 전)', items: hold });
    S.push({ key: 'x-ban', grp: gx, h: '사용 금지 표현 (상품)', items: ban });
    return S;
  }
  function plain(t) {
    return String(t).replace(/\s*\((?:컨텍스트|10장)[^)]*\)/g, '').replace(/\s*\(10장[^)]*\)/g, '');
  }
  var GRP = { reels: '릴스 가이드 (2026-12-10 가이드라인 기준)', seed: '시딩', gonggu: '공구', expr: '상품 표현 기준' };
  function briefTitle(mode, pid, purpose) {
    return mode === 'prod' ? prodName(pid) + ' · ' + (purpose === 'seed' ? '시딩' : purpose === 'both' ? '시딩+공구' : '공구') : '브랜드 공통';
  }
  function briefText(mode, pid, purpose) {
    var S = compose(mode, pid, purpose), L = [], todo = [];
    L.push('[닥터칸나랩 인플루언서 브리프 · ' + briefTitle(mode, pid, purpose) + ']');
    L.push('※ 이 초안은 담당자 확인 후 보냅니다.');
    var lastGrp;
    S.forEach(function (s) {
      if (!s.items.length) return;
      if (s.grp && s.grp !== lastGrp) { lastGrp = s.grp; L.push(''); L.push('▶ ' + GRP[s.grp]); }
      L.push(''); L.push('■ ' + s.h);
      s.items.forEach(function (i) {
        var line = '- ' + plain(i.t) + (i.alt ? ' (대체: ' + i.alt + ')' : '') + (i.note ? ' (' + i.note + ')' : '') + (i.link ? ' ' + i.link : '');
        L.push(line);
        if (/확인 필요/.test(i.t)) todo.push(s.h + ': ' + plain(i.t));
      });
    });
    if (todo.length) { L.push(''); L.push('[발송 전 삭제: 확인 필요]'); todo.forEach(function (x) { L.push('- ' + x); }); }
    return L.join('\n');
  }
  function briefTsv(mode, pid, purpose) {
    var S = compose(mode, pid, purpose), R = [['구분', '섹션', '내용', '상태', '대체·비고']];
    var cell = function (x) { return String(x == null ? '' : x).replace(/[\t\r\n]+/g, ' ').trim(); };
    S.forEach(function (s) {
      s.items.forEach(function (i) {
        var st = i.st ? (i.st === 'use' ? '사용 가능(조건부)' : D.badges[i.st]) : (i.b ? D.badges[i.b] : '');
        R.push([briefTitle(mode, pid, purpose), s.h, plain(i.t) + (i.link ? ' ' + i.link : ''), st, i.alt || i.note || '']);
      });
    });
    return R.map(function (r) { return r.map(cell).join('\t'); }).join('\n');
  }
  function itemHtml(i) {
    var st = i.st === 'use' ? '<span class="badge b-use">사용 가능(조건부)</span>' : badge(i.b);
    var t = i.link ? esc(plain(i.t)) + ' <a href="' + esc(i.link) + '" target="_blank" rel="noopener noreferrer">' + esc(i.link) + '</a>' : esc(plain(i.t));
    return '<li>' + (st ? st + ' ' : '') + t + (i.src === 'prod' ? ' <span class="tag">상품 기준</span>' : '') +
      (i.alt ? '<div class="hint">대체: ' + esc(i.alt) + '</div>' : '') + (i.note ? '<div class="hint">' + esc(i.note) + '</div>' : '') + '</li>';
  }
  var PURP = [['seed', '시딩'], ['gonggu', '공구'], ['both', '시딩+공구']];
  function presetRow(pos) {
    var G = D.guide, h = '<button class="chip' + (ui.mode === 'common' ? ' on' : '') + '" data-act="gpreset" data-v="common">브랜드 공통</button>';
    Object.keys(G.products).forEach(function (id) {
      PURP.forEach(function (p) {
        var on = ui.mode === 'prod' && ui.gprod === id && ui.gpurp === p[0];
        h += '<button class="chip' + (on ? ' on' : '') + '" data-act="gpreset" data-v="' + id + ':' + p[0] + '">' + esc(G.products[id].short || prodName(id)) + ' ' + p[1] + '</button>';
      });
    });
    return '<div class="card gpick gpreset" data-pos="' + pos + '"><div class="gsel"><b>원탭 가이드</b>' + h + '</div></div>';
  }
  function gcards(S) {
    var out = '', last, open = false;
    var card = function (s) { return s.items.length ? '<div class="card"><h4>' + esc(s.h) + '</h4><ul class="glist">' + s.items.map(itemHtml).join('') + '</ul></div>' : ''; };
    S.forEach(function (s) {
      if (s.grp !== last) {
        if (open) out += '</div>';
        last = s.grp; open = true;
        out += (s.grp ? '<h3 class="ghead">' + GRP[s.grp] + '</h3>' : '') + '<div class="grid g2 gcards">';
      }
      out += card(s);
    });
    return out + (open ? '</div>' : '');
  }
  function viewGuide() {
    var G = D.guide, mode = ui.mode, pid = ui.gprod, purpose = ui.gpurp;
    if (!G.products[pid]) pid = ui.gprod = Object.keys(G.products)[0];
    var S = compose(mode, pid, purpose), txt = briefText(mode, pid, purpose);
    var desc = mode === 'common' ? '브랜드 공통: 시딩·공구 안내에 공통으로 들어가는 것만 보입니다.' : '상품별: 브랜드 공통 위에 상품 항목을 더합니다. 겹치는 항목은 상품 쪽이 우선하고 "상품 기준" 표시가 붙습니다.';
    return head('시딩·공구 가이드 · 브리프', desc) +
      presetRow('top') + '<div class="card gpick"><div class="hint">현재 선택: <b>' + esc(briefTitle(mode, pid, purpose)) + '</b> · 기준일 ' + esc(G.d) + '. 값이 없는 칸은 지어내지 않고 "확인 필요"로 표시합니다.</div></div>' +
      gcards(S) +
      '<div class="section"><h3>브리프 복사</h3><div class="note" style="margin-bottom:10px">위 선택대로 만든 문장입니다. 보내기 전에 담당자 확인이 필요하며, 마지막 "확인 필요" 목록은 발송 전에 지웁니다.</div>' +
      '<textarea id="brief" class="brief" readonly rows="16" aria-label="브리프 문장">' + esc(txt) + '</textarea>' +
      '<div class="toolbar" style="margin-top:8px"><button class="btn pri" data-act="gcopy">브리프 복사</button><button class="btn" data-act="gtsv">구글 시트용 TSV 복사</button><span id="gmsg" class="hint" role="status"></span></div></div>' + presetRow('bottom');
  }
  function renderMode() {
    $('#modebar').innerHTML = '<b>가이드 모드</b>' + [['common', '브랜드 공통'], ['prod', '상품별']].map(function (m) {
      return '<button class="chip' + (ui.mode === m[0] ? ' on' : '') + '" data-act="mode" data-v="' + m[0] + '">' + m[1] + '</button>';
    }).join('') + '<span class="hint">시딩·공구 가이드 탭에 적용됩니다</span>';
  }
  function copyText(txt, okMsg) {
    var done = function () { var m = $('#gmsg'); if (m) m.textContent = okMsg; };
    var fallback = function () {
      var ta = document.createElement('textarea'); ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { var m = $('#gmsg'); if (m) m.textContent = '복사에 실패했습니다. 위 글상자에서 직접 선택해 복사하세요.'; }
      ta.remove();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, fallback); else fallback();
  }

  /* ───────── 탭: 채널·퍼널·비용 ───────── */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { return ymd(new Date()); }
  function weekStart() { var d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return ymd(d); }
  function infList() { var l = store.get('kl.inf', []); return Array.isArray(l) ? l : []; }
  function stIdx(s) { return D.plan.infl.status.indexOf(s); }
  function metrics(list) {
    var n = function (min) { return list.filter(function (r) { return stIdx(r.status) >= min; }).length; };
    var div = function (a, b) { return b ? Math.round(a / b * 100) + '% (' + a + '/' + b + ')' : '데이터 없음'; };
    return {
      resp: div(n(2), n(1)), post: div(n(4), n(3)), conv: div(n(5), n(4)), reuse: n(6) + '건 (동의 기준)'
    };
  }
  function viewPlan() {
    var P = D.plan, list = infList(), M = metrics(list), ws = weekStart(), chk = store.get('kl.fchk', {});
    var ch = '<div class="grid g2">' + P.channels.map(function (c) {
      return '<div class="card"><h3>' + esc(c.name) + ' <span class="tag">' + esc(c.kind) + '</span></h3><div class="hint">' + esc(c.note) + '</div>' +
        '<table class="kv" style="margin-top:10px">' + c.rows.map(function (r) {
          return '<tr><th>' + esc(r.k) + '</th><td>' + r.v.map(function (i) { return '<div>' + badge(i.b) + ' ' + esc(i.t) + '</div>'; }).join('') + '</td></tr>';
        }).join('') + '</table></div>';
    }).join('') + '</div>';
    var fn = '<div class="note" style="margin-bottom:10px">이번 주 시작일 ' + esc(ws) + ' (월요일 기준). 체크는 주가 바뀌면 새로 시작합니다. 지표는 "인플루언서 관리" 탭 목록의 상태로 자동 계산합니다. 목록이 비어 있으면 "데이터 없음"입니다.</div>' +
      '<div class="grid g2">' + P.funnel.map(function (s) {
        return '<div class="card"><h3>' + esc(s.name) + '</h3><div class="hint">' + esc(s.goal) + '</div>' +
          '<h4 style="margin:10px 0 4px">이번 주 실행 체크리스트</h4><ul class="glist">' + s.checks.map(function (t, i) {
            var k = ws + ':' + s.id + ':' + i;
            return '<li><label><input type="checkbox" data-act="fchk" data-k="' + k + '"' + (chk[k] ? ' checked' : '') + '> ' + esc(t) + '</label></li>';
          }).join('') + '</ul>' +
          '<h4 style="margin:10px 0 4px">지표</h4><table class="kv">' + s.metrics.map(function (m) {
            return '<tr><th>' + esc(m.n) + '</th><td><b>' + esc(M[m.k]) + '</b><div class="hint">계산: ' + esc(m.f) + '</div></td></tr>';
          }).join('') + '</table></div>';
      }).join('') + '</div>';
    var c = store.get('kl.cost', {}), C = P.cost;
    var num = function (k) { var v = parseFloat(String(c[k] || '').replace(/,/g, '')); return isNaN(v) ? null : v; };
    var cost = num('unit'), ship = num('ship'), ppl = num('ppl'), qty = num('qty');
    var ok = cost != null && ship != null && ppl != null && qty != null;
    var total = ok ? (cost * qty + ship) * ppl : null;
    var inp = function (k, label, ph) {
      return '<label class="fld">' + label + '<input type="text" inputmode="decimal" data-act="costin" data-k="' + k + '" value="' + esc(c[k] || '') + '" placeholder="' + ph + '"></label>';
    };
    var cs = '<div class="card"><div class="warn" style="margin-bottom:10px"><b>' + esc(C.premise) + '</b></div><div class="note" style="margin-bottom:10px">' + esc(C.note) + '</div>' +
      '<div class="form costf">' + inp('unit', '제품 원가 (개당, 원)', '직접 입력') + inp('qty', '1인당 제공 수량 (개)', '직접 입력') + inp('ship', '배송비 (건당, 원)', '직접 입력') + inp('ppl', '제공 인원 (명)', '직접 입력') + '</div>' +
      '<table class="kv" style="margin-top:10px"><tr><th>예상 비용</th><td><b>' + (ok ? total.toLocaleString('ko-KR') + '원' : '입력 필요') + '</b><div class="hint">계산식: (제품 원가 × 수량 + 배송비) × 인원. 광고비·현금 원고료는 0으로 보고 계산에 넣지 않습니다.' +
      (list.length ? ' 현재 목록에서 "제품 발송" 이상 ' + list.filter(function (r) { return stIdx(r.status) >= 3; }).length + '명.' : '') + '</div></td></tr>' +
      '<tr><th>비용에 넣지 않은 것</th><td>' + C.unknown.map(function (u) { return '<div>' + badge('verify') + ' ' + esc(u) + '</div>'; }).join('') + '</td></tr></table></div>';
    return head('시딩 채널 · 3단계 퍼널 · 비용 구조', '채널 두 개의 진행 방식, 단계별 이번 주 할 일과 지표, 비용 구조입니다. 값이 없는 칸은 지어내지 않고 "확인 필요"로 표시했습니다.') +
      '<div class="section"><h3>시딩 채널</h3>' + ch + '</div><div class="section"><h3>3단계 퍼널</h3>' + fn + '</div><div class="section"><h3>비용 구조</h3>' + cs + '</div>';
  }

  /* ───────── 탭: 인플루언서 관리 (브라우저 저장) ───────── */
  ui.inf = { sheet: '전체', f: 'all', q: '', open: null };
  function csvParse(text, delim) {
    var rows = [], row = [], cur = '', q = false, i, ch;
    text = text.replace(/^﻿/, '');
    for (i = 0; i < text.length; i++) {
      ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
      else if (ch === '"') q = true;
      else if (ch === delim) { row.push(cur); cur = ''; }
      else if (ch === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
      else if (ch !== '\r') cur += ch;
    }
    if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
    return rows;
  }
  var ALIAS = {
    name: ['계정명', '이름', 'name'], acct: ['인플루언서id', '계정id', '계정', '아이디', 'id'], chan: ['채널'],
    foll: ['팔로워(명)', '팔로워'], cat: ['카테고리', '주요타겟및특징', '주요타겟'], status: ['진행여부', '상태'],
    next: ['다음연락일'], memo: ['메모'], sheet: ['탭', '시트']
  };
  function norm(h) { return String(h || '').toLowerCase().replace(/\s+/g, ''); }
  function importRows(text, defSheet) {
    var delim = text.indexOf('\t') >= 0 ? '\t' : ',';
    var rows = csvParse(text, delim), hi = -1, map = {};
    for (var r = 0; r < Math.min(rows.length, 6) && hi < 0; r++) {
      var m = {}, hits = 0;
      rows[r].forEach(function (h, ci) {
        var nh = norm(h);
        Object.keys(ALIAS).forEach(function (k) { if (m[k] == null && ALIAS[k].indexOf(nh) >= 0) { m[k] = ci; hits++; } });
      });
      if (hits >= 2) { hi = r; map = m; }
    }
    if (hi < 0) { map = { name: 0, acct: 1, chan: 2, foll: 3, cat: 4, status: 5, next: 6, memo: 7 }; hi = -1; }
    var list = infList(), added = 0, updated = 0, S = D.plan.infl.status;
    rows.slice(hi + 1).forEach(function (cells) {
      var g = function (k) { return map[k] != null && cells[map[k]] != null ? String(cells[map[k]]).trim() : ''; };
      if (!g('name') && !g('acct')) return;
      var st = g('status'), memo = g('memo');
      if (st && S.indexOf(st) < 0) { memo = (memo ? memo + ' / ' : '') + '원본 진행여부: ' + st; st = ''; }
      var rec = { name: g('name'), acct: g('acct'), chan: g('chan'), foll: g('foll'), cat: g('cat'), status: st || S[0], next: g('next'), memo: memo, sheet: g('sheet') || (defSheet && defSheet !== '전체' ? defSheet : '미지정') };
      var ex = rec.acct ? list.filter(function (x) { return x.acct === rec.acct && x.sheet === rec.sheet; })[0] : null;
      if (ex) {
        ['name', 'chan', 'foll', 'cat', 'next', 'memo'].forEach(function (k) { if (rec[k]) ex[k] = rec[k]; });
        if (st) ex.status = st; updated++;
      } else { rec.id = uid(); rec.log = []; list.push(rec); added++; }
    });
    store.set('kl.inf', list);
    return { added: added, updated: updated, header: hi >= 0 };
  }
  function infRows() {
    var I = ui.inf, t = today(), q = I.q.toLowerCase();
    return infList().filter(function (r) {
      if (I.sheet !== '전체' && r.sheet !== I.sheet) return false;
      if (I.f === 'today' && !(r.next && r.next <= t && stIdx(r.status) < 6)) return false;
      if (q && (r.name + ' ' + r.acct + ' ' + r.memo + ' ' + r.cat).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
  }
  function infTable() {
    var I = ui.inf, S = D.plan.infl.status, t = today(), rows = infRows();
    if (!rows.length) return '<div class="note">표시할 사람이 없습니다. 위에서 CSV를 올리거나 표를 붙여넣거나 한 명씩 추가하세요.' + (I.f === 'today' ? ' (오늘 연락할 사람 필터 적용 중)' : '') + '</div>';
    return table(['이름', '계정', '채널', '팔로워', '카테고리', '상태', '다음 연락일', '메모'], rows.map(function (r) {
      var due = r.next && r.next <= t && stIdx(r.status) < 6;
      var open = I.open === r.id;
      var main = '<tr' + (due ? ' class="due"' : '') + '><td><button class="btn sm" data-act="infopen" data-id="' + r.id + '">' + (open ? '▾ ' : '▸ ') + esc(r.name || '(이름 없음)') + '</button></td>' +
        '<td>' + esc(r.acct) + '</td><td>' + esc(r.chan) + '</td><td>' + esc(r.foll) + '</td><td>' + esc(r.cat) + '</td>' +
        '<td><select data-act="infst" data-id="' + r.id + '" aria-label="상태">' + S.map(function (s) { return '<option' + (s === r.status ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></td>' +
        '<td>' + esc(r.next) + (due ? ' <span class="tag">오늘 연락</span>' : '') + '</td><td>' + esc(r.memo) + '</td></tr>';
      if (!open) return main;
      var step = S.map(function (s, i) { return '<button class="chip' + (s === r.status ? ' on' : '') + '" data-act="infstep" data-id="' + r.id + '" data-v="' + s + '">' + (i + 1) + '. ' + s + '</button>'; }).join('');
      var log = (r.log || []).slice().reverse().map(function (l) { return '<li><b>' + esc(l.d) + '</b> ' + esc(l.t) + '</li>'; }).join('') || '<li class="hint">연락 이력이 없습니다.</li>';
      return main + '<tr><td colspan="8" class="detail"><div class="chips" style="margin-bottom:8px">' + step + '</div>' +
        '<div class="form infd"><label class="fld">채널<select data-act="infchan" data-id="' + r.id + '"><option value=""></option>' + D.plan.infl.channels.map(function (c) { return '<option' + (c === r.chan ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></label>' +
        '<label class="fld">다음 연락일<input type="date" data-act="infnext" data-id="' + r.id + '" value="' + esc(r.next) + '"></label>' +
        '<label class="fld wide">메모<textarea data-act="infmemo" data-id="' + r.id + '" rows="2">' + esc(r.memo) + '</textarea></label></div>' +
        '<h4 style="margin:10px 0 4px">연락 이력</h4><ul class="glist">' + log + '</ul>' +
        '<div class="toolbar"><input type="text" id="log-t" placeholder="오늘 연락한 내용 (예: 이메일 발송, 회신 대기)" style="flex:1;min-width:200px"><button class="btn pri" data-act="infloga" data-id="' + r.id + '">이력 추가</button><button class="btn" data-act="infdel" data-id="' + r.id + '">이 사람 삭제</button></div></td></tr>';
    }), 'inftbl');
  }
  function viewInfl() {
    var I = ui.inf, P = D.plan.infl, list = infList(), t = today();
    var dueN = list.filter(function (r) { return r.next && r.next <= t && stIdx(r.status) < 6; }).length;
    var chips = ['전체'].concat(P.tabs).concat(list.some(function (r) { return r.sheet === '미지정'; }) ? ['미지정'] : []).map(function (s) {
      return '<button class="chip' + (I.sheet === s ? ' on' : '') + '" data-act="infsheet" data-v="' + esc(s) + '">' + esc(s) + '</button>';
    }).join('');
    return head('인플루언서 관리', '한 사람씩 상태·연락일·이력을 관리합니다. 입력한 내용은 이 브라우저에만 저장되고(새로고침해도 남음) 공개 저장소에는 올라가지 않습니다.') +
      '<div class="note" style="margin-bottom:12px"><b>구글 시트 연결 방식:</b> 이 화면은 서버·로그인이 없는 정적 페이지라 시트에 직접 쓸 수 없습니다. 그래서 시트에서 복사해 붙여넣거나 CSV로 올려 가져오고, 바꾼 내용은 CSV로 내려받아 시트에 붙여넣습니다. 기준 시트는 "' + esc(P.sheetName) + '"이며 칼럼 이름(' + esc(P.cols.slice(0, 4).join(' · ')) + ' 등)은 시트 그대로 인식합니다. 시트에 "진행여부" 칼럼이 이미 있어 새 칼럼은 필요 없습니다.</div>' +
      '<div class="card" style="margin-bottom:12px"><h4 style="margin-bottom:6px">목록 가져오기</h4>' +
      '<div class="toolbar"><input type="file" id="inf-file" accept=".csv,.tsv,.txt"><span class="hint">현재 탭 선택: <b>' + esc(I.sheet) + '</b> (탭 칼럼이 없는 파일은 이 탭으로 들어갑니다)</span></div>' +
      '<textarea id="inf-paste" class="brief" rows="3" placeholder="시트에서 표를 복사해 여기에 붙여넣으세요 (제목 줄이 있어도 칼럼 이름 줄을 찾아 읽습니다)"></textarea>' +
      '<div class="toolbar" style="margin-top:8px"><button class="btn pri" data-act="infpaste">붙여넣은 표 가져오기</button><span id="inf-msg" class="hint" role="status"></span></div>' +
      '<h4 style="margin:10px 0 6px">한 명 추가</h4><div class="toolbar"><input type="text" id="a-name" placeholder="이름(계정명)"><input type="text" id="a-acct" placeholder="계정(ID)"><select id="a-chan"><option value="">채널</option>' + P.channels.map(function (c) { return '<option>' + c + '</option>'; }).join('') + '</select><button class="btn" data-act="infadd">추가</button></div></div>' +
      '<div class="toolbar"><div class="chips">' + chips + '</div></div>' +
      '<div class="toolbar"><button class="chip' + (I.f === 'all' ? ' on' : '') + '" data-act="inff" data-v="all">전체 ' + list.length + '명</button><button class="chip' + (I.f === 'today' ? ' on' : '') + '" data-act="inff" data-v="today">오늘 연락할 사람 ' + dueN + '명</button>' +
      '<input type="search" id="inf-q" placeholder="이름·계정·메모 검색" value="' + esc(I.q) + '"><button class="btn" data-act="infcsv">CSV 내려받기</button><button class="btn" data-act="infsheetcopy">진행여부 열만 복사</button><span id="inf-msg2" class="hint" role="status"></span></div>' +
      '<div id="inf-tbl">' + infTable() + '</div>' +
      '<div class="hint" style="margin-top:8px">"오늘 연락할 사람" = 다음 연락일이 오늘이거나 지난 사람 중 아직 "공구 전환" 전인 사람. 상태는 ' + esc(P.status.join(' → ')) + ' 순서입니다.</div>';
  }
  function csvCell(x) { x = String(x == null ? '' : x); return /[",\n\r]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; }
  function download(name, text) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
  }
  function infCsv() {
    var rows = [['탭', '인플루언서 ID', '계정명', '채널', '팔로워(명)', '카테고리', '진행여부', '다음 연락일', '메모', '연락 이력']];
    infList().forEach(function (r) {
      rows.push([r.sheet, r.acct, r.name, r.chan, r.foll, r.cat, r.status, r.next, r.memo, (r.log || []).map(function (l) { return l.d + ' ' + l.t; }).join(' | ')]);
    });
    return rows.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n');
  }
  function infAct(act, el) {
    var id = el.getAttribute('data-id'), v = el.getAttribute('data-v') != null ? el.getAttribute('data-v') : el.value, list = infList();
    var rec = list.filter(function (r) { return r.id === id; })[0];
    var save = function () { store.set('kl.inf', list); };
    if (act === 'infopen') { ui.inf.open = ui.inf.open === id ? null : id; return render(); }
    if ((act === 'infst' || act === 'infstep') && rec) { rec.status = v; save(); return render(); }
    if (act === 'infchan' && rec) { rec.chan = v; save(); return render(); }
    if (act === 'infnext' && rec) { rec.next = v; save(); return render(); }
    if (act === 'infmemo' && rec) { rec.memo = v; save(); return render(); }
    if (act === 'infloga' && rec) {
      var t = ($('#log-t').value || '').trim(); if (!t) return;
      rec.log = rec.log || []; rec.log.push({ d: today(), t: t }); save(); return render();
    }
    if (act === 'infdel') { store.set('kl.inf', list.filter(function (r) { return r.id !== id; })); ui.inf.open = null; return render(); }
  }

  /* ───────── 렌더·이벤트 ───────── */
  var VIEWS = { status: viewStatus, legal: viewLegal, comp: viewComp, seed: viewSeed, guide: viewGuide, plan: viewPlan, infl: viewInfl, work: viewWork, road: viewRoad };
  function renderTabs() {
    $('#tabs').innerHTML = TABS.map(function (t) {
      return '<button class="tab" role="tab" data-act="tab" data-v="' + t.id + '" aria-selected="' + (ui.tab === t.id) + '">' + t.label + '</button>';
    }).join('');
  }
  function render() {
    renderTabs();
    renderMode();
    $('#main').innerHTML = VIEWS[ui.tab]();
  }
  function go(id, noHash) {
    ui.tab = VIEWS[id] ? id : 'status';
    if (!noHash) { try { history.replaceState(null, '', '#' + ui.tab); } catch (e) { /* ignore */ } }
    render();
    window.scrollTo(0, 0);
  }
  function uid() { return 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  document.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-act]');
    if (!el) return;
    var act = el.getAttribute('data-act'), v = el.getAttribute('data-v'), id = el.getAttribute('data-id');
    if (el.tagName === 'INPUT') return;
    if (act === 'tab') return go(v);
    if (act === 'proj') { ui.proj = v; return render(); }
    if (act === 'exprst') { ui.exprSt = v; return render(); }
    if (act === 'compsub') { ui.compSub = v; return render(); }
    if (act === 'worksub') { ui.workSub = v; return render(); }
    if (act === 'mode') { ui.mode = v === 'prod' ? 'prod' : 'common'; store.set('kl.mode', ui.mode); if (ui.tab !== 'guide') return go('guide'); return render(); }
    if (act === 'gprod') { ui.gprod = v; return render(); }
    if (act === 'gpreset') {
      if (v === 'common') ui.mode = 'common';
      else { var pp = v.split(':'); ui.mode = 'prod'; ui.gprod = pp[0]; ui.gpurp = pp[1]; }
      store.set('kl.mode', ui.mode); render(); window.scrollTo(0, 0); return;
    }
    if (act === 'infsheet') { ui.inf.sheet = v; return render(); }
    if (act === 'inff') { ui.inf.f = v; return render(); }
    if (act === 'infopen' || act === 'infstep' || act === 'infloga' || act === 'infdel') return infAct(act, el);
    if (act === 'infadd') {
      var nm = $('#a-name').value.trim(), ac = $('#a-acct').value.trim();
      if (!nm && !ac) return;
      var l = infList(); l.push({ id: uid(), name: nm, acct: ac, chan: $('#a-chan').value, foll: '', cat: '', status: D.plan.infl.status[0], next: '', memo: '', log: [], sheet: ui.inf.sheet === '전체' ? '미지정' : ui.inf.sheet });
      store.set('kl.inf', l); return render();
    }
    if (act === 'infpaste') {
      var tx = $('#inf-paste').value; if (!tx.trim()) { $('#inf-msg').textContent = '붙여넣은 내용이 없습니다.'; return; }
      var res = importRows(tx, ui.inf.sheet); render(); var mm = $('#inf-msg'); if (mm) mm.textContent = res.added + '명 추가, ' + res.updated + '명 갱신' + (res.header ? '' : ' (칼럼 이름 줄을 못 찾아 기본 순서로 읽음: 이름, 계정, 채널, 팔로워, 카테고리, 상태, 다음 연락일, 메모)'); return;
    }
    if (act === 'infcsv') { download('kanna-influencers-' + today() + '.csv', infCsv()); var m2 = $('#inf-msg2'); if (m2) m2.textContent = 'CSV를 내려받았습니다. 구글 시트에 가져오거나 붙여넣으세요.'; return; }
    if (act === 'infsheetcopy') {
      var tsv = infList().map(function (r) { return [r.sheet, r.acct, r.status].join('\t'); }).join('\n');
      var ta = document.createElement('textarea'); ta.value = '탭\t인플루언서 ID\t진행여부\n' + tsv; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
      var okc = false; try { okc = document.execCommand('copy'); } catch (e) { /* ignore */ } ta.remove();
      var m3 = $('#inf-msg2'); if (m3) m3.textContent = okc ? '탭·ID·진행여부 3열을 복사했습니다.' : '복사에 실패했습니다. CSV를 내려받아 사용하세요.'; return;
    }
    if (act === 'gpurp') { ui.gpurp = v === 'gonggu' ? 'gonggu' : 'seed'; return render(); }
    if (act === 'gcopy') return copyText(briefText(ui.mode, ui.gprod, ui.gpurp), '브리프 문장을 복사했습니다.');
    if (act === 'gtsv') return copyText(briefTsv(ui.mode, ui.gprod, ui.gpurp), '구글 시트용 TSV를 복사했습니다. 시트 셀에 붙여넣으세요.');
    if (act === 'itemf') { ui.itemF = v; return render(); }
    if (act === 'ckreset') { store.set('kl.checks', {}); return render(); }
    if (act === 'badd') {
      var name = $('#b-name').value.trim();
      if (!name) { $('#b-name').focus(); return; }
      var cards = store.get('kl.board', []);
      cards.push({ id: uid(), name: name, grade: $('#b-grade').value, product: $('#b-prod').value, conflict: $('#b-conf').value, stage: parseInt($('#b-stage').value, 10) || 0, note: $('#b-note').value.trim() });
      store.set('kl.board', cards); return render();
    }
    if (act === 'bmove') {
      var d = parseInt(el.getAttribute('data-d'), 10), b = store.get('kl.board', []);
      b.forEach(function (c) {
        if (c.id !== id) return;
        var ns = Math.max(0, Math.min(D.stages.length - 1, c.stage + d));
        if (ns >= 1 && c.stage < 1 && c.conflict === '확인 필요' &&
          !window.confirm('이해충돌 확인이 필요한 계정입니다. 확인 전에는 제안하지 않습니다. 그래도 "제안" 단계로 옮길까요?')) return;
        c.stage = ns;
      });
      store.set('kl.board', b); return render();
    }
    if (act === 'bdel') { store.set('kl.board', store.get('kl.board', []).filter(function (c) { return c.id !== id; })); return render(); }
    if (act === 'caladd') {
      var topic = $('#c-topic').value.trim();
      if (!topic) { $('#c-topic').focus(); return; }
      var cal = store.get('kl.cal', []);
      cal.push({ id: uid(), date: $('#c-date').value, product: $('#c-prod').value, channel: $('#c-chan').value, status: $('#c-st').value, topic: topic });
      store.set('kl.cal', cal); return render();
    }
    if (act === 'caldel') { store.set('kl.cal', store.get('kl.cal', []).filter(function (c) { return c.id !== id; })); return render(); }
    if (act === 'export') return doExport();
    if (act === 'import') return $('#imp-file').click();
  });
  document.addEventListener('change', function (ev) {
    var el = ev.target;
    if (el.id === 'expr-scope') { ui.exprScope = el.value; $('#expr-tbl').innerHTML = exprTable(); return; }
    if (el.id === 'imp-file') return doImport(el);
    if (el.id === 'inf-file') {
      var f = el.files && el.files[0]; if (!f) return;
      var fr = new FileReader();
      fr.onload = function () { var res = importRows(String(fr.result), ui.inf.sheet); render(); var mm = $('#inf-msg'); if (mm) mm.textContent = f.name + ': ' + res.added + '명 추가, ' + res.updated + '명 갱신'; };
      fr.readAsText(f, 'utf-8'); return;
    }
    var act = el.getAttribute && el.getAttribute('data-act');
    if (act === 'infst' || act === 'infchan' || act === 'infnext' || act === 'infmemo') return infAct(act, el);
    if (act === 'fchk') { var fk = store.get('kl.fchk', {}); fk[el.getAttribute('data-k')] = el.checked; store.set('kl.fchk', fk); return; }
    if (act === 'costin') { var cc = store.get('kl.cost', {}); cc[el.getAttribute('data-k')] = el.value; store.set('kl.cost', cc); return render(); }
    if (act === 'ck') {
      var c = store.get('kl.checks', {}); c[el.getAttribute('data-id')] = el.checked; store.set('kl.checks', c); return render();
    }
    if (act === 'resolve') {
      var r = store.get('kl.resolved', {}); r[el.getAttribute('data-k')] = el.checked; store.set('kl.resolved', r); return render();
    }
  });
  document.addEventListener('input', function (ev) {
    var el = ev.target;
    if (el.id === 'expr-q') { ui.exprQ = el.value; $('#expr-tbl').innerHTML = exprTable(); }
    if (el.id === 'inf-q') { ui.inf.q = el.value; $('#inf-tbl').innerHTML = infTable(); }
    if (el.id === 'item-q') { ui.itemQ = el.value; $('#item-tbl').innerHTML = itemTable(); }
  });
  window.addEventListener('hashchange', function () { go(location.hash.slice(1), true); });

  function doExport() {
    var out = { app: 'kanna-lab-dashboard', exported: new Date().toISOString(), ctx: D.meta.version };
    KEYS.forEach(function (k) { out[k] = store.get(k, null); });
    var blob = new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'kanna-lab-dashboard-state.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  function doImport(input) {
    var f = input.files && input.files[0];
    if (!f) return;
    var rd = new FileReader();
    rd.onload = function () {
      try {
        var o = JSON.parse(rd.result);
        if (o.app !== 'kanna-lab-dashboard') throw new Error('형식이 다릅니다');
        KEYS.forEach(function (k) { if (o[k] != null) store.set(k, o[k]); });
        render();
      } catch (e) { window.alert('불러오기에 실패했습니다: ' + e.message); }
      input.value = '';
    };
    rd.readAsText(f);
  }

  /* 초기 화면 */
  $('#asof').textContent = '컨텍스트 ' + D.meta.version + ' · ' + D.meta.ctxDate + ' 기준 · Notion·시트 확인 ' + D.meta.syncDate + ' · ' + D.meta.lastMeeting + ' 이후 회의 기록 없음';
  $('.top-meta').insertAdjacentHTML('beforeend',
    '<button class="btn sm" data-act="export" title="체크·보드·캘린더 입력을 파일로 저장">내보내기</button>' +
    '<button class="btn sm" data-act="import" title="내보낸 파일 불러오기">불러오기</button>' +
    '<input type="file" id="imp-file" accept="application/json,.json" hidden>');
  $('#legend').innerHTML = ['ok', 'claim', 'verify', 'ban', 'hyp'].map(function (b) {
    var d = { ok: '공식 자료·브랜드 제공 값으로 확인', claim: '브랜드 측 자료에 있으나 검증 못함', verify: '사용 전 근거 필요', ban: '쓰지 않는다', hyp: '시장·고객 추정, 검증 전' }[b];
    return '<span>' + badge(b) + ' ' + d + '</span>';
  }).join('') + '<span>' + useLabel + ' 조건을 지킬 때만 (이 화면의 라벨)</span>';
  go(location.hash ? location.hash.slice(1) : 'status', true);
})();
