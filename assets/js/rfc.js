(function () {
  'use strict';

  var page = document.getElementById('rfc-page');
  var opener = document.querySelector('[data-rfc-open]');
  var back = page ? page.querySelector('.rfc-back') : null;

  function open() {
    if (!page) return;
    page.classList.add('is-open');
    page.setAttribute('aria-hidden', 'false');
    document.body.classList.add('rfc-open');
    if (back) back.focus();
  }

  function close() {
    if (!page) return;
    page.classList.remove('is-open');
    page.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('rfc-open');
    if (opener) opener.focus();
  }

  if (opener) opener.addEventListener('click', open);
  if (back) back.addEventListener('click', close);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && page && page.classList.contains('is-open')) close();
  });

  if (!page) return;

  const RFCS = [
    {
      number: 1925,
      title: "The Twelve Networking Truths",
      points: [
        "Everything has to work first; no matter how hard you push, you cannot force data faster than the speed of light.",
        "With enough money and thrust, anything can fly, even if it has terrible aerodynamics.",
        "Adding more layers of abstraction solves every problem except having too many layers of abstraction.",
        "Some problems are inherently complex; pretending they are simple only pushes the pain somewhere else.",
        "Good, fast, cheap: pick any two, because you will never get all three."
      ]
    },
    {
      number: 760,
      title: "DoD Standard Internet Protocol (Postel's Law)",
      points: [
        "Be conservative in what you send and liberal in what you accept.",
        "Output strictly valid, predictable data so other systems never have to guess your intent.",
        "Handle messy, slightly malformed inputs gracefully instead of crashing on minor quirks.",
        "Systems survive in the real world through tolerance, not rigid perfection."
      ]
    },
    {
      number: 793,
      title: "Transmission Control Protocol (TCP)",
      points: [
        "Assume the underlying network is unreliable, out of order, and constantly dropping packets.",
        "Acknowledge what arrives, retransmit what gets lost, and pace your speed so you do not overwhelm the receiver.",
        "Never trust that a remote peer is alive without proving it through a handshake."
      ]
    },
    {
      number: 1149,
      title: "A Standard for the Transmission of IP Datagrams on Avian Carriers",
      points: [
        "High throughput and low latency are two completely different things.",
        "A carrier pigeon has terrible ping times, yet carries massive bandwidth per trip.",
        "Never confuse physical capacity with responsiveness."
      ]
    },
    {
      number: 2119,
      title: "Key words for use in RFCs to Indicate Requirement Levels",
      points: [
        "Words like MUST, SHOULD, and MAY prevent endless arguments when used consistently.",
        "Reserve strict mandatory rules only for things required for real interoperability or safety.",
        "Ambiguous specifications create incompatible implementations."
      ]
    },
    {
      number: 3339,
      title: "Date and Time on the Internet: Timestamps",
      points: [
        "Store and exchange timestamps in UTC with an explicit offset, never local wall-clock time.",
        "Format dates from largest unit to smallest (YYYY-MM-DD) so text sorting matches chronological sorting.",
        "Ambiguous regional date formats cause silent, expensive bugs."
      ]
    },
    {
      number: 1958,
      title: "Architectural Principles of the Internet",
      points: [
        "Keep the core network simple and push intelligence to the edges.",
        "Prefer modular designs with clean interfaces over monolithic architectures.",
        "Avoid single points of failure and design for heterogeneity from day one."
      ]
    },
    {
      number: 3439,
      title: "Some Internet Architectural Guidelines and Philosophy",
      points: [
        "Simplicity is the primary mechanism for scaling distributed systems.",
        "Optimizing one layer in isolation often degrades the overall system.",
        "Complexity compounds nonlinearly until nobody understands how the system fails."
      ]
    },
    {
      number: 2324,
      title: "Hyper Text Coffee Pot Control Protocol (HTCPCP/1.0)",
      points: [
        "Return clear, honest errors when a client asks a resource to do something fundamentally impossible.",
        "Do not abuse HTTP semantics to control physical appliances without proper state modeling.",
        "Status 418 reminds engineers that protocols reflect human humor as much as formal logic."
      ]
    },
    {
      number: 3514,
      title: "The Security Flag in the IPv4 Header (The Evil Bit)",
      points: [
        "Security cannot rely on untrusted actors voluntarily declaring malicious intent.",
        "Never build defenses that assume attackers will follow the rules of your protocol.",
        "Trust must be verified cryptographically, never taken at face value."
      ]
    },
    {
      number: 1035,
      title: "Domain Names - Implementation and Specification",
      points: [
        "Indirection lets human-readable names stay constant while underlying infrastructure changes.",
        "Caching with explicit Time-To-Live (TTL) values makes global lookups fast and resilient.",
        "Distributed hierarchies scale better than any single central directory."
      ]
    },
    {
      number: 1918,
      title: "Address Allocation for Private Internets",
      points: [
        "Not every machine needs a globally unique address to communicate.",
        "Scoping resources into private and public tiers dramatically extends scarce address space.",
        "Clear boundaries between internal and external networks simplify local administration."
      ]
    },
    {
      number: 2616,
      title: "Hypertext Transfer Protocol -- HTTP/1.1",
      points: [
        "Stateless requests make servers easy to scale, cache, and recover after crashes.",
        "Safe methods like GET should never trigger side effects.",
        "Explicit cache headers save more bandwidth than clever compression."
      ]
    },
    {
      number: 791,
      title: "Internet Protocol (IP)",
      points: [
        "Deliver packets on a best-effort basis without guaranteeing order or arrival.",
        "Keep packet headers lean so routers can forward traffic at line speed.",
        "Decouple addressing from physical hardware so networks can evolve independently."
      ]
    },
    {
      number: 768,
      title: "User Datagram Protocol (UDP)",
      points: [
        "When timeliness matters more than perfection, skip retransmissions and send raw datagrams.",
        "Minimal overhead enables real-time voice, video, and DNS queries to stay fast.",
        "Let the application decide how much reliability it actually needs."
      ]
    },
    {
      number: 1216,
      title: "Gigabit Network Economics and Paradigm Shifts",
      points: [
        "When a resource becomes orders of magnitude cheaper, stop hoarding it and rethink your design.",
        "Rules invented for scarce bandwidth become bottlenecks when networks turn abundant.",
        "Question inherited optimizations whenever hardware capabilities leap forward."
      ]
    },
    {
      number: 1217,
      title: "Memo from the Consortium for Slow Commotion Research (CSCR)",
      points: [
        "Faster networks do not automatically produce better thinking or better software.",
        "Sometimes deliberate latency gives humans time to verify before acting.",
        "Speed without direction only amplifies mistakes."
      ]
    },
    {
      number: 1882,
      title: "The 12-Days of Technology Before Christmas",
      points: [
        "Legacy systems accumulate layer upon layer of patches over time.",
        "Every quick fix eventually becomes someone else's permanent dependency.",
        "Maintainability requires pruning old complexity, not just adding features."
      ]
    },
    {
      number: 2549,
      title: "IP over Avian Carriers with Quality of Service",
      points: [
        "Adding QoS labels does not increase total capacity when the physical medium is saturated.",
        "Prioritization only decides who suffers first during congestion.",
        "Real reliability requires redundant paths, not just fancier headers."
      ]
    },
    {
      number: 2795,
      title: "The Infinite Monkey Protocol Suite (IMPS)",
      points: [
        "Random trial-and-error without feedback loops takes effectively forever to produce valid output.",
        "Validation and structured constraints beat brute force every single time.",
        "Coordination overhead grows rapidly as worker count scales."
      ]
    },
    {
      number: 3251,
      title: "Electricity over IP",
      points: [
        "Not every physical problem should be solved by wrapping it in an IP packet.",
        "Know where software abstractions end and physical constraints begin.",
        "Over-engineering simple utilities creates fragile dependencies."
      ]
    },
    {
      number: 5513,
      title: "IANA Considerations for Three Letter Acronyms",
      points: [
        "Jargon and acronyms exclude newcomers and obscure simple ideas.",
        "Namespace collisions happen quickly when everyone invents shorthand.",
        "Clear plain language communicates better than insider abbreviations."
      ]
    },
    {
      number: 5841,
      title: "TCP Option to Denote Packet Mood",
      points: [
        "Observability helps operators understand why a system is struggling, not just that it failed.",
        "Lightweight telemetry signals can reveal system stress before total collapse.",
        "Systems communicate best when they expose honest health indicators."
      ]
    },
    {
      number: 6592,
      title: "The Null Packet",
      points: [
        "Sometimes doing nothing and sending nothing is the cleanest protocol action.",
        "Unnecessary chatter wastes energy, bandwidth, and processing cycles.",
        "Silence is a valid state in well-designed state machines."
      ]
    },
    {
      number: 6919,
      title: "Further Key Words for Use in RFCs to Indicate Requirement Levels",
      points: [
        "Saying 'MUST (BUT WE KNOW YOU WON'T)' acknowledges the gap between specs and reality.",
        "Requirements fail when they ignore developer incentives and real-world deadlines.",
        "Good standards make the right thing the easiest thing to implement."
      ]
    },
    {
      number: 748,
      title: "Telnet Randomly-Lose Option",
      points: [
        "Testing systems under intentional packet loss exposes hidden assumptions.",
        "Chaos engineering has roots in deliberate network fault injection.",
        "If your software only works on a perfect network, it is broken."
      ]
    },
    {
      number: 821,
      title: "Simple Mail Transfer Protocol (SMTP)",
      points: [
        "Store-and-forward queues let unreliable networks deliver messages reliably over time.",
        "Human-readable text commands make protocols dramatically easier to debug.",
        "Decouple sending from immediate recipient availability."
      ]
    },
    {
      number: 1122,
      title: "Requirements for Internet Hosts - Communication Layers",
      points: [
        "Documenting edge cases and failure modes matters as much as the happy path.",
        "Default configurations shape the health of the entire ecosystem.",
        "Exponential backoff prevents recovering clients from crushing a struggling server."
      ]
    },
    {
      number: 3751,
      title: "Omniscience Protocol Requirements",
      points: [
        "Never design distributed systems assuming global, instantaneous knowledge of state.",
        "Every node acts on slightly stale information.",
        "Embrace eventual consistency where strict consensus is physically impossible."
      ]
    },
    {
      number: 9110,
      title: "HTTP Semantics",
      points: [
        "Separate message semantics from wire transport so protocols can evolve across HTTP/1.1, HTTP/2, and HTTP/3.",
        "Idempotent operations allow safe automatic retries when networks hiccup.",
        "Clear status codes let intermediaries and clients react intelligently without parsing payloads."
      ]
    }
  ];

  const textCache = new Map();
  let activeTocLinks = [];

  function getDayIndex() {
    const now = new Date();
    const utcDays = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
    return ((utcDays % RFCS.length) + RFCS.length) % RFCS.length;
  }

  function formatToday() {
    const now = new Date();
    return now.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function parseAndRenderRfcText(rawText) {
    const textEl = document.getElementById("rfc-text");
    const tocListEl = document.getElementById("toc-list");
    const lines = rawText.split(/\r?\n/);

    const sections = [];
    const htmlLines = [];

    // Cabeçalhos padrão de RFC ("1. Introduction", "2.1. Basic Rules", "Appendix A.", "References"),
    // ignorando linhas do sumário que têm pontilhado (".....").
    const numberedHeadingRegex = /^(\d+(?:\.\d+)*)\.?\s+([A-Z][A-Za-z0-9\s\-:\/(),'"&]+)$/;
    const namedHeadingRegex = /^(Abstract|Status of This Memo|Copyright Notice|Table of Contents|Introduction|Security Considerations|IANA Considerations|References|Normative References|Informative References|Acknowledgements|Author's Address|Authors' Addresses|Appendix [A-Z0-9]+.*)$/;

    let sectionCounter = 0;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();

      const hasDotLeaders = /\.{4,}/.test(trimmed) || /\s+\d+$/.test(trimmed);

      if (trimmed.length > 0 && trimmed.length <= 72 && !hasDotLeaders) {
        const numMatch = line.match(numberedHeadingRegex);
        const namedMatch = !numMatch ? line.match(namedHeadingRegex) : null;

        if (numMatch || namedMatch) {
          sectionCounter++;
          const id = `rfc-sec-${sectionCounter}`;
          const isSub = numMatch ? numMatch[1].includes(".") : false;
          const label = trimmed;

          sections.push({ id, label, isSub });
          htmlLines.push(`<span id="${id}" class="rfc-section-anchor">${escapeHtml(line)}</span>`);
          continue;
        }
      }

      htmlLines.push(escapeHtml(line));
    }

    textEl.innerHTML = htmlLines.join("\n");

    tocListEl.innerHTML = "";
    activeTocLinks = [];

    if (sections.length === 0) {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = "#rfc-text";
      a.textContent = "Full Text";
      li.appendChild(a);
      tocListEl.appendChild(li);
      return;
    }

    sections.forEach(sec => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = `#${sec.id}`;
      a.textContent = sec.label;
      if (sec.isSub) {
        a.classList.add("toc-sub");
      }
      li.appendChild(a);
      tocListEl.appendChild(li);
      activeTocLinks.push({ id: sec.id, link: a });
    });

    updateActiveTocOnScroll();
  }

  function updateActiveTocOnScroll() {
    if (!activeTocLinks.length) return;

    const scrollOffset = 140;
    let currentId = activeTocLinks[0].id;

    for (let i = 0; i < activeTocLinks.length; i++) {
      const el = document.getElementById(activeTocLinks[i].id);
      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= scrollOffset) {
          currentId = activeTocLinks[i].id;
        } else {
          break;
        }
      }
    }

    activeTocLinks.forEach(item => {
      if (item.id === currentId) {
        item.link.classList.add("active");
      } else {
        item.link.classList.remove("active");
      }
    });
  }

  async function loadFullRfcText(rfcNumber) {
    const textEl = document.getElementById("rfc-text");
    const tocListEl = document.getElementById("toc-list");

    if (textCache.has(rfcNumber)) {
      parseAndRenderRfcText(textCache.get(rfcNumber));
      return;
    }

    textEl.textContent = `Loading RFC ${rfcNumber}...`;
    tocListEl.innerHTML = "";

    const primaryUrl = `https://www.rfc-editor.org/rfc/rfc${rfcNumber}.txt`;
    const fallbackUrl = `https://www.ietf.org/rfc/rfc${rfcNumber}.txt`;

    try {
      let response = await fetch(primaryUrl);
      if (!response.ok) {
        response = await fetch(fallbackUrl);
      }
      if (!response.ok) {
        throw new Error("Fetch failed");
      }
      const rawText = await response.text();
      textCache.set(rfcNumber, rawText);
      parseAndRenderRfcText(rawText);
    } catch (err) {
      textEl.textContent = `Unable to load inline text for RFC ${rfcNumber}. Open ${primaryUrl} directly.`;
    }
  }

  function renderRfc(index) {
    const item = RFCS[index];
    const url = `https://www.rfc-editor.org/rfc/rfc${item.number}.txt`;

    const linkEl = document.getElementById("rfc-link");
    linkEl.textContent = `RFC ${item.number} — ${item.title}`;
    linkEl.href = url;

    const pointsEl = document.getElementById("rfc-points");
    pointsEl.innerHTML = "";
    item.points.forEach(point => {
      const li = document.createElement("li");
      li.textContent = point;
      pointsEl.appendChild(li);
    });

    loadFullRfcText(item.number);
  }

  function init() {
    document.getElementById("today-date").textContent = formatToday();
    page.addEventListener("scroll", updateActiveTocOnScroll, { passive: true });
    renderRfc(getDayIndex());
  }

  init();
})();
