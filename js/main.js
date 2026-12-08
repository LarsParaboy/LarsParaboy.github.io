/* ============================================
   Lars.Dev — 站点交互逻辑
   ============================================ */
(function () {
  'use strict';

  /* ---------- 文章数据 ---------- */
  const posts = [
    {
      slug: 'ai-coding-assistant',
      title: '从零搭建属于你的 AI 编程助手',
      excerpt: '大模型不只是聊天窗口。本文记录我如何把 LLM 接入日常开发流程，构建一个真正懂我代码库的编程助手。',
      date: '2026-11-28',
      read: '8 分钟',
      tags: ['AI', '工程实践'],
      content: `
        <p>过去一年，我一直在使用各种 AI 编程工具。它们很棒，但总有一个问题：它们不了解我的项目。直到我决定自己动手，把一个真正理解代码库的助手接进工作流。</p>
        <h2 id="why">为什么需要自己的助手</h2>
        <p>通用模型擅长写代码片段，但一旦涉及具体业务逻辑、内部约定和历史包袱，它就开始胡思乱想。我们需要的不是更聪明的模型，而是<strong>拥有上下文的模型</strong>。</p>
        <blockquote>真正有用的 AI 助手，不是知道所有语言，而是知道你这家公司为什么这样写。</blockquote>
        <h2 id="architecture">整体架构</h2>
        <p>我把系统拆成三层：索引层、检索层和生成层。索引层负责把代码、文档和提交历史向量化；检索层根据当前任务找到最相关的上下文；生成层负责把上下文和指令组织成最终提示词。</p>
        <pre><code>// 一个最小可用的上下文组装函数
function buildContext(task, snippets) {
  return [
    { role: 'system', content: 'You are a senior engineer in this codebase.' },
    { role: 'user', content: snippets.map(s => s.content).join('\\n') },
    { role: 'user', content: task }
  ];
}</code></pre>
        <h3 id="indexing">索引层的坑</h3>
        <p>不要一股脑把整个仓库塞进向量库。我最初的尝试效果极差，后来改成按语义单元切分：函数、类、模块说明，并给每个块附带文件路径和行号。检索质量立刻提升了一大截。</p>
        <h2 id="lessons">几个实践经验</h2>
        <ul>
          <li>上下文不是越多越好，相关性比数量重要。</li>
          <li>给模型看到测试文件，往往比看实现文件更有效。</li>
          <li>保留工具调用链路，方便出问题时回溯。</li>
          <li>永远让人做最终决策，AI 只负责提供建议。</li>
        </ul>
        <p>这套系统现在每天帮我省下大量重复劳动。它不完美，但已经足够证明：把 AI 放进真实上下文，价值会成倍放大。</p>
      `
    },
    {
      slug: 'react-19-in-practice',
      title: 'React 19 实战：那些真正改变开发体验的细节',
      excerpt: 'Actions、useOptimistic、Server Components 逐渐成熟。抛开发布文案，看看升级后我的代码究竟发生了什么变化。',
      date: '2026-11-12',
      read: '6 分钟',
      tags: ['React', '前端'],
      content: `
        <p>每次大版本更新都有大量新 API，但真正进入日常代码的寥寥无几。React 19 里，我觉得值得关注的是异步状态管理终于有了官方答案。</p>
        <h2 id="actions">Actions 让状态管理变简单</h2>
        <p>以前处理表单提交，我们要手动维护 loading、error、success 三个状态。现在可以把异步函数直接交给 transition：</p>
        <pre><code>function CommentForm() {
  const [error, submitAction] = useActionState(async (_, form) => {
    const ok = await postComment(form.get('text'));
    return ok ? null : '提交失败，请重试';
  }, null);

  return &lt;form action={submitAction}&gt;...&lt;/form&gt;;
}</code></pre>
        <p>代码少了，边界情况也更清晰了。React 会帮你处理并发、中断和状态回滚。</p>
        <h2 id="optimistic">乐观更新终于不疼了</h2>
        <p><code>useOptimistic</code> 是我最喜欢的新钩子。它让“先显示成功，失败再回滚”这种体验变得非常自然，不再需要自己维护一份影子状态。</p>
        <h3 id="server-components">Server Components 的取舍</h3>
        <p>它确实减少了客户端 bundle，但也带来了新的心智负担。我的建议是：数据获取留在服务端，交互逻辑留给客户端，别为了“全部 Server”而牺牲可读性。</p>
        <blockquote>架构的价值在于降低认知成本，而不是追上新潮流的名词。</blockquote>
        <h2 id="conclusion">小结</h2>
        <p>React 19 不是颠覆式升级，而是一次体验修补。它把社区反复造轮子的部分收进了框架，这件事本身就很值得升级。</p>
      `
    },
    {
      slug: 'system-design-cache',
      title: '写给开发者的系统设计入门：从缓存说起',
      excerpt: '缓存不是简单地加一层 Redis。穿透、击穿、雪崩、一致性，每一个名词背后都是一次线上事故。',
      date: '2026-10-30',
      read: '10 分钟',
      tags: ['架构', '后端'],
      content: `
        <p>如果把系统设计比作烹饪，缓存大概就是盐——人人都在用，但用错一点整道菜就毁了。这篇从最基础的场景出发，聊聊缓存那些必须搞懂的问题。</p>
        <h2 id="why-cache">为什么需要缓存</h2>
        <p>数据库是系统的瓶颈，缓存把热点数据放到更快的地方。一个典型的分层是：CPU 缓存 → 应用内缓存 → Redis → 数据库。越往上越快，也越贵、越小。</p>
        <h2 id="three-problems">三个经典问题</h2>
        <h3 id="penetration">缓存穿透</h3>
        <p>查询一个根本不存在的数据，请求每次都打到数据库。解决方案：布隆过滤器，或者把空结果也缓存一小段时间。</p>
        <h3 id="breakdown">缓存击穿</h3>
        <p>某个热点 key 突然过期，瞬间大量请求涌向数据库。解决方案：互斥锁重建，或者逻辑过期。</p>
        <h3 id="avalanche">缓存雪崩</h3>
        <p>大批 key 同时过期，数据库直接被打挂。解决方案：给过期时间加随机抖动。</p>
        <pre><code>const ttl = 3600 + Math.floor(Math.random() * 300);
await redis.set(key, value, 'EX', ttl);</code></pre>
        <h2 id="consistency">一致性怎么保证</h2>
        <p>最常见的模式是 Cache Aside：读时先读缓存， miss 再读库并回写；写时先更新数据库，再删除缓存。注意是删除，不是更新，因为更新顺序更容易出问题。</p>
        <blockquote>没有银弹。所有缓存策略都是在一致性、性能和复杂度之间做取舍。</blockquote>
        <h2 id="summary">写在最后</h2>
        <p>理解缓存，本质上是在理解系统的读写路径。画出数据流图，标注每一步可能失败的地方，答案往往就浮现了。</p>
      `
    },
    {
      slug: 'typescript-type-gymnastics',
      title: 'TypeScript 类型体操：从入门到放弃再到精通',
      excerpt: '条件类型、映射类型、模板字面量类型——看起来像玄学，其实都有清晰的推理规则。',
      date: '2026-10-08',
      read: '7 分钟',
      tags: ['TypeScript', '前端'],
      content: `
        <p>很多人第一次看到复杂类型定义会想：这真的是给人类写的代码吗？其实类型体操有套路可循，掌握几个核心工具就能解决大部分场景。</p>
        <h2 id="basics">先理解条件类型</h2>
        <p>条件类型就是类型层面的 if-else：</p>
        <pre><code>type IsString&lt;T&gt; = T extends string ? true : false;
type A = IsString&lt;'hello'&gt;; // true
type B = IsString&lt;42&gt;;       // false</code></pre>
        <p>配合 <code>infer</code> 可以从类型中提取信息，比如取出函数返回值：</p>
        <pre><code>type ReturnOf&lt;T&gt; = T extends (...args: any[]) =&gt; infer R ? R : never;</code></pre>
        <h2 id="mapped">映射类型</h2>
        <p>映射类型可以批量改造属性。把接口所有字段变成可选，只需要：</p>
        <pre><code>type Partial&lt;T&gt; = { [K in keyof T]?: T[K] };</code></pre>
        <h2 id="template">模板字面量类型</h2>
        <p>TS 4.1 之后，字符串也能参与类型计算。这在定义 CSS 类名、事件名时非常有用：</p>
        <pre><code>type EventName = 'click' | 'focus';
type Handler = \`on\${Capitalize&lt;EventName&gt;}\`; // 'onClick' | 'onFocus'</code></pre>
        <h3 id="advice">什么时候该停手</h3>
        <p>类型系统是为了表达意图，不是为了炫技。如果一个类型定义需要读五分钟才能看懂，那它带来的收益很可能小于维护成本。</p>
        <blockquote>好的类型像好的注释：让错误更早暴露，而不是让读者更困惑。</blockquote>
      `
    },
    {
      slug: 'productivity-toolchain',
      title: '我的效率工具链：终端、编辑器与自动化',
      excerpt: '工具不是越多越好。这套用了两年的组合，帮我把注意力留给真正重要的事情。',
      date: '2026-09-21',
      read: '5 分钟',
      tags: ['效率', '工具'],
      content: `
        <p>每隔一段时间我就会重构一次工具链。折腾本身很有趣，但真正留下来的，一定是那些降低摩擦、又不抢走注意力的工具。</p>
        <h2 id="terminal">终端</h2>
        <p>我用 zsh + Oh My Zsh，配合 fzf 做模糊搜索，ripgrep 做内容查找，eza 替代 ls。几个高频别名：</p>
        <pre><code>alias gs='git status -sb'
alias glog='git log --oneline --graph --decorate -20'
alias ..='cd ..'</code></pre>
        <h2 id="editor">编辑器</h2>
        <p>VS Code 里我只保留少数几个插件：GitLens、Prettier、Error Lens 和一个主题。插件多了启动变慢，心智负担也变重。</p>
        <h3 id="automation">自动化</h3>
        <p>重复三次以上的操作就该自动化。我用简单脚本处理：提交前检查、截图归档、生成周报模板。不需要复杂框架，几行 shell 就够。</p>
        <blockquote>工具的目标不是让你更忙，而是让你更少地被打断。</blockquote>
        <h2 id="principle">一个原则</h2>
        <p>每引入一个新工具，就问自己：它解决了一个真实问题吗？如果答案是否定的，就先删掉它。</p>
      `
    },
    {
      slug: 'github-pages-blog',
      title: '用 GitHub Pages 免费部署个人博客',
      excerpt: '从创建仓库到绑定域名，一篇写给新手的完整指南。让你的文字被世界看到。',
      date: '2026-09-02',
      read: '4 分钟',
      tags: ['GitHub', '部署'],
      content: `
        <p>个人博客不一定需要服务器。GitHub Pages 足够稳定、免费，而且和代码托管天然集成。这篇记录最简流程。</p>
        <h2 id="repo">创建仓库</h2>
        <p>新建一个公开仓库，名字建议用 <code>username.github.io</code>，这样访问地址就是 <code>https://username.github.io</code>。</p>
        <h2 id="upload">上传文件</h2>
        <p>把静态网站文件推到仓库即可。GitHub Actions 或 Jekyll 会自动构建。如果你用的是纯静态 HTML，可以在仓库根目录添加一个 <code>.nojekyll</code> 文件跳过构建。</p>
        <pre><code>git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/USERNAME/USERNAME.github.io.git
git push -u origin main</code></pre>
        <h2 id="pages">启用 Pages</h2>
        <p>进入仓库 Settings → Pages，Source 选择 main 分支，保存。几分钟后站点就可以访问了。</p>
        <h3 id="domain">自定义域名</h3>
        <p>在域名服务商添加 CNAME 记录指向 <code>username.github.io</code>，再在仓库里添加同名 CNAME 文件即可。</p>
        <blockquote>把想法发布出去，比追求完美的博客系统更重要。</blockquote>
      `
    }
  ];

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- 通用 UI ---------- */
  function initCommon() {
    $('#year') && ($('#year').textContent = new Date().getFullYear());

    // 主题切换
    const saved = localStorage.getItem('lars-theme');
    if (saved) document.body.dataset.theme = saved;
    const themeBtn = $('#themeToggle');
    themeBtn && themeBtn.addEventListener('click', () => {
      const next = document.body.dataset.theme === 'light' ? 'dark' : 'light';
      document.body.dataset.theme = next;
      localStorage.setItem('lars-theme', next);
    });

    // 移动菜单
    const menuBtn = $('#menuToggle');
    const nav = $('#mainNav');
    menuBtn && menuBtn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });

    // 滚动状态 & 返回顶部
    const header = $('#siteHeader');
    const backTop = $('#backToTop');
    const progress = $('#readingProgress');
    function onScroll() {
      const y = window.scrollY;
      header && header.classList.toggle('scrolled', y > 20);
      backTop && backTop.classList.toggle('visible', y > 400);
      if (progress) {
        const h = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    backTop && backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    // 滚动显现
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); } });
    }, { threshold: 0.1 });
    $$('.reveal').forEach(el => observer.observe(el));
  }

  /* ---------- 粒子背景 ---------- */
  function initParticles() {
    const canvas = $('#particles');
    if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = canvas.getContext('2d');
    let particles = [];
    let w, h;
    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      const count = Math.min(70, Math.floor(w / 20));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        r: Math.random() * 1.6 + 0.4,
        vx: (Math.random() - 0.5) * 0.22, vy: (Math.random() - 0.5) * 0.22,
        a: Math.random() * 0.5 + 0.15
      }));
    }
    resize();
    window.addEventListener('resize', resize);
    function draw() {
      ctx.clearRect(0, 0, w, h);
      const isLight = document.body.dataset.theme === 'light';
      const rgb = isLight ? '20, 60, 110' : '0, 240, 255';
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + rgb + ',' + p.a + ')';
        ctx.fill();
      });
      // 连线
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x, dy = particles[i].y - particles[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 120) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = 'rgba(' + rgb + ',' + (0.12 * (1 - d / 120)) + ')';
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(draw);
    }
    draw();
  }

  /* ---------- 卡片模板 ---------- */
  function postCard(post, index) {
    return `
      <a class="post-card reveal" href="post.html?slug=${encodeURIComponent(post.slug)}">
        <span class="card-index">${String(index + 1).padStart(2, '0')}</span>
        <div class="post-meta"><span class="meta-tag">#${post.tags[0]}</span><span>${post.date}</span></div>
        <h3>${post.title}</h3>
        <p class="post-excerpt">${post.excerpt}</p>
        <div class="post-footer">
          <div class="post-tags">${post.tags.map(t => `<span class="post-tag">${t}</span>`).join('')}</div>
          <span class="read-more">${post.read} →</span>
        </div>
      </a>`;
  }

  /* ---------- 首页 ---------- */
  function initHome() {
    const featured = $('#featuredPosts');
    if (featured) featured.innerHTML = posts.slice(0, 3).map(postCard).join('');

    // 数字计数动画
    const stats = $$('[data-count]');
    if (stats.length) {
      const obs = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (!e.isIntersecting) return;
          const el = e.target, target = +el.dataset.count;
          let cur = 0;
          const step = Math.max(1, Math.ceil(target / 40));
          const timer = setInterval(() => {
            cur += step;
            if (cur >= target) { cur = target; clearInterval(timer); }
            el.textContent = cur;
          }, 26);
          obs.unobserve(el);
        });
      }, { threshold: 0.6 });
      stats.forEach(s => obs.observe(s));
    }

    // 打字机
    const typed = $('#typed-text');
    if (typed) {
      const words = ['未来', '更好的产品', '有趣的东西', '无限可能'];
      let wi = 0, ci = 0, deleting = false;
      function tick() {
        const word = words[wi];
        ci += deleting ? -1 : 1;
        typed.textContent = word.slice(0, ci);
        let delay = deleting ? 80 : 150;
        if (!deleting && ci === word.length) { deleting = true; delay = 1800; }
        else if (deleting && ci === 0) { deleting = false; wi = (wi + 1) % words.length; delay = 350; }
        setTimeout(tick, delay);
      }
      setTimeout(tick, 900);
    }
  }

  /* ---------- 列表页 ---------- */
  function initPostsPage() {
    const grid = $('#allPosts');
    if (!grid) return;
    const total = $('#totalPosts');
    total && (total.textContent = posts.length);

    const allTags = ['全部', ...new Set(posts.flatMap(p => p.tags))];
    const filters = $('#tagFilters');
    filters.innerHTML = allTags.map((t, i) => `<button class="filter-chip ${i === 0 ? 'active' : ''}" data-tag="${t}">${t}</button>`).join('');

    let activeTag = '全部', keyword = '';
    function render() {
      const list = posts.filter(p => {
        const tagOk = activeTag === '全部' || p.tags.includes(activeTag);
        const text = (p.title + p.excerpt + p.tags.join('')).toLowerCase();
        return tagOk && text.includes(keyword.toLowerCase());
      });
      grid.innerHTML = list.map(postCard).join('');
      const empty = $('#emptyState');
      empty && (empty.hidden = list.length > 0);
      // 新插入的卡片需要触发显现
      const obs = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } });
      }, { threshold: 0.05 });
      $$('.post-card', grid).forEach(el => obs.observe(el));
    }
    render();

    filters.addEventListener('click', e => {
      const btn = e.target.closest('.filter-chip');
      if (!btn) return;
      $$('.filter-chip', filters).forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeTag = btn.dataset.tag;
      render();
    });
    const input = $('#searchInput');
    input && input.addEventListener('input', e => { keyword = e.target.value.trim(); render(); });
  }

  /* ---------- 文章页 ---------- */
  function initPostPage() {
    const container = $('#articleContent');
    if (!container) return;
    const slug = new URLSearchParams(location.search).get('slug');
    const idx = posts.findIndex(p => p.slug === slug);
    if (idx < 0) {
      container.innerHTML = '<h1>文章未找到</h1><p><a href="posts.html" class="text-link">返回文章列表 →</a></p>';
      return;
    }
    const post = posts[idx];
    document.title = post.title + ' — Lars.Dev';
    $('#breadcrumbTitle').textContent = post.title;

    container.innerHTML = `
      <header class="article-header">
        <h1>${post.title}</h1>
        <div class="article-meta">
          <span>📅 ${post.date}</span><span>⏱ ${post.read}</span>
          ${post.tags.map(t => `<span class="tag">#${t}</span>`).join('')}
        </div>
      </header>
      <div class="article-cover" aria-hidden="true"></div>
      <div class="article-body">${post.content}</div>
      <div class="article-tags">${post.tags.map(t => `<span class="post-tag"># ${t}</span>`).join('')}</div>`;

    // 目录
    const toc = $('#toc');
    if (toc) {
      const headings = $$('h2[id], h3[id]', container);
      toc.innerHTML = headings.map(h => `<a href="#${h.id}" class="${h.tagName === 'H3' ? 'level-3' : ''}">${h.textContent}</a>`).join('');
      const obs = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (!e.isIntersecting) return;
          $$('a', toc).forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
        });
      }, { rootMargin: '-80px 0px -70% 0px' });
      headings.forEach(h => obs.observe(h));
    }

    // 上一篇 / 下一篇
    const nav = $('#postNav');
    if (nav) {
      const prev = posts[idx - 1], next = posts[idx + 1];
      nav.innerHTML = `
        ${prev ? `<a href="post.html?slug=${prev.slug}"><small>← 上一篇</small>${prev.title}</a>` : '<span></span>'}
        ${next ? `<a class="next" href="post.html?slug=${next.slug}"><small>下一篇 →</small>${next.title}</a>` : '<span></span>'}`;
    }
  }

  /* ---------- 启动 ---------- */
  initCommon();
  initParticles();
  initHome();
  initPostsPage();
  initPostPage();
})();
