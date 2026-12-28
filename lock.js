/* 구글 로그인과 링크 주소 불러오기. 고칠 필요 없습니다 */
const 잠금 = (() => {
  const V = 'https://www.gstatic.com/firebasejs/13.5.1/firebase-';
  let A, S, auth, db;
  const set = () => typeof 잠금설정 !== 'undefined' && 잠금설정.apiKey && 잠금설정.authDomain && 잠금설정.projectId;
  const ref = () => S.doc(db, 'links', 'main');
  return {
    준비됨: set,
    /* 상태가 바뀔 때마다 알린다: {user, urls, error} */
    async 시작(알림) {
      if (!set()) return 알림({ user: null, urls: {}, error: 'config' });
      try {
        const [app, a, s] = await Promise.all(['app', 'auth', 'firestore'].map(n => import(V + n + '.js')));
        A = a; S = s;
        const x = app.initializeApp(잠금설정); auth = A.getAuth(x); db = S.getFirestore(x);
      } catch (e) { return 알림({ user: null, urls: {}, error: 'load' }); }
      let turn = 0;
      A.onAuthStateChanged(auth, async user => {
        const me = ++turn;
        if (!user) return 알림({ user: null, urls: {} });
        try {
          const d = await S.getDoc(ref());
          if (me === turn) 알림({ user, urls: (d.exists() && d.data().urls) || {} });
        } catch (e) {
          if (me === turn) 알림({ user, urls: {}, error: e.code === 'permission-denied' ? 'denied' : 'read' });
        }
      });
    },
    로그인() {
      const p = new A.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
      return A.signInWithPopup(auth, p);
    },
    로그아웃: () => A.signOut(auth),
    저장: urls => S.setDoc(ref(), { urls }),
    가능: () => !!A,
    설명(e) {
      const c = (e && e.code) || e || '';
      if (/popup-closed|cancelled-popup/.test(c)) return '';
      return { config: '로그인 설정이 아직 비어 있습니다.', load: '로그인 기능을 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.', denied: '허용된 계정이 아닙니다. 다른 계정으로 로그인해 주세요.', read: '주소를 불러오지 못했습니다. 잠시 뒤 새로고침해 주세요.',
        'auth/popup-blocked': '팝업이 막혔습니다. 이 사이트의 팝업을 허용해 주세요.', 'auth/unauthorized-domain': '파이어베이스의 승인된 도메인에 이 사이트 주소를 추가해 주세요.', 'auth/operation-not-allowed': '파이어베이스에서 구글 로그인을 켜 주세요.', 'permission-denied': '이 계정에는 저장할 권한이 없습니다.' }[c] || '문제가 생겼습니다. (' + (c || '알 수 없음') + ')';
    },
  };
})();
