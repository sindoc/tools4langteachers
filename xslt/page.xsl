<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="3.0"
                xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
                xmlns:xs="http://www.w3.org/2001/XMLSchema"
                xmlns:db="http://docbook.org/ns/docbook"
                xmlns:xlink="http://www.w3.org/1999/xlink"
                xmlns:site="https://sindoc.github.io/tools4langteachers/ns/site"
                xmlns:cefr="https://sindoc.github.io/tools4langteachers/ns/cefr"
                xmlns:course="https://sindoc.github.io/tools4langteachers/ns/course"
                xmlns:lexicon="https://sindoc.github.io/tools4langteachers/ns/lexicon"
                exclude-result-prefixes="#all"
                expand-text="yes">

  <!-- The page: its frame, and one template for each interactive part.
       A part is written here complete with its labels and buttons. The scripts only fill in
       what depends on the student, the level or the search: elements with an id. -->

  <xsl:param name="font" as="xs:string"
             select="'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@400;600;800&amp;display=swap'"/>

  <xsl:variable name="framework" as="element(cefr:framework)" select="/site:planner/site:content/cefr:framework"/>
  <xsl:variable name="levels" as="element(cefr:level)+" select="$framework/cefr:levels/cefr:level"/>
  <xsl:variable name="skills" as="element(cefr:skill)+" select="$framework/cefr:skills/cefr:skill"/>
  <xsl:variable name="classroom-skills" as="element(cefr:skill)+" select="$skills[@classroom = 'true']"/>

  <!-- ── the frame ─────────────────────────────────────────────────────── -->

  <xsl:template match="site:planner">
    <html lang="{@xml:lang}" data-descriptors="en">
      <xsl:call-template name="head">
        <xsl:with-param name="style" select="'style.css'"/>
        <xsl:with-param name="script" select="'js/main.js'"/>
      </xsl:call-template>
      <body>
        <xsl:call-template name="icons"/>
        <xsl:call-template name="masthead"/>
        <xsl:call-template name="language-bar"/>
        <main>
          <xsl:apply-templates select="site:pages/site:page"/>
        </main>
        <xsl:call-template name="companion"/>
        <xsl:apply-templates select="site:colophon"/>
      </body>
    </html>
  </xsl:template>

  <!-- For a planner or a review: anything with db:info -->
  <xsl:template name="head">
    <xsl:param name="style" as="xs:string+"/>
    <xsl:param name="script" as="xs:string"/>
    <head>
      <xsl:comment> Made from XML with XSLT 3.0. Study it, change it: https://github.com/sindoc/tools4langteachers </xsl:comment>
      <meta charset="utf-8"/>
      <meta name="viewport" content="width=device-width, initial-scale=1"/>
      <title>{db:info/db:title}</title>
      <meta name="description" content="{normalize-space(db:info/db:abstract)}"/>
      <link rel="icon" href="data:,"/>
      <link rel="alternate" type="application/rss+xml" title="{/site:planner/site:changes/db:title}" href="feed.xml"/>
      <link rel="stylesheet" href="{$font}"/>
      <xsl:for-each select="$style">
        <link rel="stylesheet" href="{.}"/>
      </xsl:for-each>
      <script type="module" src="js/menu.js"/>
      <script type="module" src="{$script}"/>
    </head>
  </xsl:template>

  <!-- The bar of Lutino, at the top of the masthead: js/menu.js opens it -->
  <xsl:template match="site:lutino">
    <div class="lutino">
      <a class="brand" href="{site:name/@xlink:href}">
        <xsl:call-template name="logo"/>
        <span>{site:name}</span>
      </a>
      <a class="lutino-part" href="{site:part/@xlink:href}">{site:part}</a>
      <nav aria-label="Lutino">
        <button class="burger" type="button" aria-expanded="false" aria-controls="lutino-menu" aria-label="Lutino menu"><i/></button>
        <div class="lutino-menu" id="lutino-menu">
          <button class="opens" type="button" aria-expanded="false" aria-controls="lutino-products">{site:products/db:title}</button>
          <div class="products" id="lutino-products" hidden="">
            <xsl:for-each select="site:products/site:product">
              <div>
                <a href="{@xlink:href}"><b>{site:name}</b></a>
                <p>{site:about}</p>
                <xsl:apply-templates select="site:place"/>
              </div>
            </xsl:for-each>
          </div>
          <xsl:apply-templates select="site:place"/>
        </div>
      </nav>
    </div>
  </xsl:template>

  <!-- The foot of lutino.io: where to go, whom to follow, and the small print -->
  <xsl:template match="site:colophon">
    <footer class="band colophon">
      <div class="who">
        <p><a href="{site:name/@xlink:href}">{site:name}</a></p>
        <p>{site:about}</p>
      </div>
      <nav class="divisions" aria-label="More on Lutino">
        <xsl:for-each select="site:division">
          <section>
            <h2>
              <xsl:choose>
                <xsl:when test="@xlink:href"><a href="{@xlink:href}">{db:title}</a></xsl:when>
                <xsl:otherwise>{db:title}</xsl:otherwise>
              </xsl:choose>
            </h2>
            <xsl:for-each select="site:about"><p>{.}</p></xsl:for-each>
            <xsl:call-template name="places"/>
          </section>
        </xsl:for-each>
      </nav>
      <div class="follow">
        <h2>{site:follow/db:title}</h2>
        <ul class="profiles">
          <xsl:for-each select="site:follow/site:profile">
            <li>
              <a href="{@xlink:href}" rel="me">
                <xsl:call-template name="logo"/>
                <span>{site:name}</span>
              </a>
            </li>
          </xsl:for-each>
        </ul>
        <xsl:for-each select="site:also">
          <div class="also">
            <b>{db:title}</b>
            <xsl:call-template name="places"/>
          </div>
        </xsl:for-each>
      </div>
      <div class="legal">
        <p>© 2026 <a href="{site:legal/site:name/@xlink:href}">{site:legal/site:name}</a></p>
        <xsl:apply-templates select="db:para"/>
        <xsl:for-each select="site:legal">
          <xsl:call-template name="places"/>
        </xsl:for-each>
      </div>
    </footer>
  </xsl:template>

  <xsl:template name="places">
    <ul>
      <xsl:for-each select="site:place">
        <li><xsl:apply-templates select="."/></li>
      </xsl:for-each>
    </ul>
  </xsl:template>

  <xsl:template match="site:place">
    <a href="{@xlink:href}">{.}</a>
  </xsl:template>

  <xsl:template name="logo">
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="{*:svg/@viewBox}" aria-hidden="true">
      <xsl:apply-templates select="*:svg/*" mode="icon"/>
    </svg>
  </xsl:template>

  <xsl:template name="masthead">
    <header class="band masthead">
      <xsl:apply-templates select="site:lutino"/>
      <nav class="tabs" id="tabs">
        <xsl:for-each select="site:pages/site:page">
          <a href="#{@name}">{db:info/db:titleabbrev}</a>
        </xsl:for-each>
      </nav>
      <div class="hero">
        <div class="chosen-level">
          <h1>{db:info/db:title}</h1>
          <b id="level-name"/>
          <small id="level-band"/>
          <p id="level-gist"/>
        </div>
        <xsl:call-template name="staircase"/>
      </div>
    </header>
  </xsl:template>

  <!-- One step for each level, with the books that Oxford puts there. -->
  <xsl:template name="staircase">
    <xsl:variable name="books" select="site:content/course:course/course:book"/>
    <div class="staircase" id="staircase" role="group" aria-label="Choose a level">
      <xsl:for-each select="$levels">
        <button data-level="{@code}" aria-label="{@code}" style="--step: {position() - 1}">
          <xsl:sequence select="cefr:breakable(@code)"/>
          <span class="badges"/>
          <span class="books">
            <xsl:for-each select="$books[@level = current()/@code]">
              <xsl:if test="position() gt 1"><br/></xsl:if>
              <xsl:text>{@code}</xsl:text>
            </xsl:for-each>
          </span>
        </button>
      </xsl:for-each>
    </div>
  </xsl:template>

  <!-- The audio companion, at the foot of the window. js/companion.js says what is playing. -->
  <xsl:template name="companion">
    <aside class="companion" id="companion" aria-label="Audio walkthrough" hidden="hidden">
      <div id="companion-text" hidden="hidden">
        <div class="companion-head">
          <p class="aside" id="companion-where"/>
          <button class="button" id="companion-close">Close</button>
        </div>
        <p id="companion-words"/>
      </div>
      <div class="companion-controls">
        <button class="companion-play" id="companion-play" aria-label="Play">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true">
            <path class="play" d="M7 4l13 8-13 8z"/>
            <path class="pause" d="M6 4h4v16H6zM14 4h4v16h-4z"/>
          </svg>
        </button>
        <p id="companion-title"><b/> <small/></p>
        <div class="choices" id="companion-steps" hidden="hidden">
          <button data-by="-1">Back</button>
          <button data-by="1">Next</button>
        </div>
        <div class="choices" id="companion-rate" role="group" aria-label="Speed">
          <button data-rate="1">1×</button>
          <button data-rate="1.5">1.5×</button>
          <button data-rate="2">2×</button>
        </div>
      </div>
    </aside>
  </xsl:template>

  <!-- Every descriptor is on the page in both languages; style.css hides one. -->
  <xsl:template name="language-bar">
    <div class="band language-bar">
      <span>Descriptors in</span>
      <div class="choices" id="language">
        <button data-value="en">English</button>
        <button data-value="fr" lang="fr">Français</button>
        <button data-value="both">Both</button>
      </div>
    </div>
  </xsl:template>

  <!-- The icons, once; <use href="#icon-listening"/> shows one. -->
  <xsl:template name="icons">
    <svg xmlns="http://www.w3.org/2000/svg" hidden="hidden">
      <xsl:for-each select="$classroom-skills">
        <symbol id="icon-{@name}" viewBox="{*:svg/@viewBox}">
          <xsl:apply-templates select="*:svg/*" mode="icon"/>
        </symbol>
      </xsl:for-each>
    </svg>
  </xsl:template>

  <xsl:mode name="icon" on-no-match="fail"/>
  <xsl:template match="*" mode="icon">
    <xsl:element name="{local-name()}" namespace="http://www.w3.org/2000/svg">
      <xsl:copy-of select="@*"/>
    </xsl:element>
  </xsl:template>

  <!-- ── pages ─────────────────────────────────────────────────────────── -->

  <xsl:template match="site:page">
    <section id="page-{@name}" class="band" hidden="hidden">
      <xsl:apply-templates/>
    </section>
  </xsl:template>

  <!-- A page in parts has a band for each part, and shows no title of its own:
       the staircase says which level it is about. -->
  <xsl:template match="site:page[site:part]">
    <section id="page-{@name}" aria-label="{db:info/db:title}" hidden="hidden">
      <xsl:apply-templates select="site:part"/>
    </section>
  </xsl:template>

  <xsl:template match="site:page[db:simplesect]">
    <section id="page-{@name}" class="band" hidden="hidden">
      <xsl:apply-templates select="db:info"/>
      <div class="columns">
        <xsl:apply-templates select="db:simplesect"/>
      </div>
    </section>
  </xsl:template>

  <xsl:template match="site:part">
    <div class="band part">
      <xsl:apply-templates/>
    </div>
  </xsl:template>

  <!-- ── a student ─────────────────────────────────────────────────────── -->

  <xsl:template match="site:student-record">
    <div class="record">
      <div class="choices" id="roster"/>
    </div>
    <div class="record" id="student-record">
      <label>Nickname or initials<input id="student-name" maxlength="40" autocomplete="off"/></label>
      <button class="button" id="student-save">Save student</button>
      <button class="button" id="student-new">Start a new one</button>
      <button class="button" id="student-delete" hidden="hidden">Delete</button>
    </div>
    <p class="aside message" id="student-message" role="status"/>
  </xsl:template>

  <!-- For each classroom skill: the ten levels to choose from, and what the chosen one means. -->
  <xsl:template match="site:placement">
    <div id="placement">
      <xsl:for-each select="$classroom-skills">
        <div class="placement {@name}" id="placement-{@name}" data-skill="{@letter}">
          <div>
            <h3>{cefr:title}</h3>
            <p class="placed"/>
          </div>
          <div>
            <div class="strip" role="group" aria-label="{cefr:title} level">
              <xsl:for-each select="$levels">
                <button data-level="{@code}">
                  <xsl:sequence select="cefr:breakable(@code)"/>
                </button>
              </xsl:for-each>
            </div>
            <div class="can-and-not-yet"/>
          </div>
        </div>
      </xsl:for-each>
    </div>
  </xsl:template>

  <xsl:template match="site:advice">
    <div class="verdict" id="advice"/>
  </xsl:template>

  <xsl:template match="site:next-goals">
    <p class="aside" id="next-goals-how"/>
    <div class="choices" id="next-goals-skill">
      <xsl:for-each select="$classroom-skills">
        <button data-value="{@letter}">{cefr:title}</button>
      </xsl:for-each>
    </div>
    <div id="next-goals"/>
  </xsl:template>

  <xsl:template match="site:next-language">
    <p class="aside" id="next-language-how"/>
    <div class="lists" id="next-language"/>
  </xsl:template>

  <!-- ── a level ───────────────────────────────────────────────────────── -->

  <xsl:template match="site:skill-summaries">
    <div class="skill-cards" id="skill-cards">
      <xsl:for-each select="$classroom-skills">
        <article class="skill-card {@name}" id="card-{@name}" data-skill="{@letter}">
          <h2><svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><use href="#icon-{@name}"/></svg>{cefr:title}</h2>
          <div class="can"/>
          <div class="not-yet"/>
        </article>
      </xsl:for-each>
    </div>
  </xsl:template>

  <xsl:template match="site:descriptor-list">
    <h2 id="descriptor-list-title"/>
    <div class="toolbar">
      <div class="choices" id="descriptor-list-skill">
        <xsl:for-each select="$skills">
          <button data-value="{@letter}">{cefr:title}</button>
        </xsl:for-each>
      </div>
      <button class="button" id="copy">Copy this checklist</button>
    </div>
    <xsl:apply-templates/>
    <div id="descriptor-list"/>
  </xsl:template>

  <xsl:template match="site:language-list">
    <h2 id="language-list-title"/>
    <p class="aside" id="language-list-how"/>
    <div class="lists" id="language-list"/>
  </xsl:template>

  <!-- ── one scale, search, quiz ───────────────────────────────────────── -->

  <xsl:template match="site:scale-ladder">
    <div class="fields">
      <label>
        <xsl:text>{@label}</xsl:text>
        <select id="scale">
          <xsl:for-each select="$skills">
            <optgroup label="{cefr:title}">
              <xsl:for-each select="cefr:scales-of(.)">
                <option value="{@xml:id}">{cefr:title[@xml:lang = 'en']}</option>
              </xsl:for-each>
            </optgroup>
          </xsl:for-each>
        </select>
      </label>
    </div>
    <div id="ladder"/>
  </xsl:template>

  <xsl:template match="site:descriptor-search">
    <div class="fields">
      <label>{@label}<input type="search" id="find" placeholder="{@example}"/></label>
    </div>
    <xsl:apply-templates/>
    <div id="hits"/>
  </xsl:template>

  <xsl:template match="site:level-quiz">
    <div class="fields">
      <label>
        <xsl:text>{@label}</xsl:text>
        <select id="quiz-skill">
          <option value="all">All four skills</option>
          <xsl:for-each select="$skills">
            <option value="{@letter}">{cefr:title}</option>
          </xsl:for-each>
        </select>
      </label>
    </div>
    <div id="quiz"/>
  </xsl:template>

</xsl:stylesheet>
