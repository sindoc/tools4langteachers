<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="3.0"
                xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
                xmlns:xs="http://www.w3.org/2001/XMLSchema"
                xmlns:db="http://docbook.org/ns/docbook"
                xmlns:site="https://sindoc.github.io/tools4langteachers/ns/site"
                xmlns:cefr="https://sindoc.github.io/tools4langteachers/ns/cefr"
                xmlns:course="https://sindoc.github.io/tools4langteachers/ns/course"
                exclude-result-prefixes="#all"
                expand-text="yes">

  <!-- review.html: the same content again, laid out to be judged. Everything is on the page;
       js/review.js only keeps and copies the comments. Fields are named after what they are
       about, and data-about says it in words. -->

  <xsl:template match="site:review">
    <html lang="en" data-descriptors="en">
      <xsl:call-template name="head">
        <xsl:with-param name="style" select="'style.css', 'review.css'"/>
        <xsl:with-param name="script" select="'js/review.js'"/>
      </xsl:call-template>
      <body>
        <header class="band masthead">
          <xsl:apply-templates select="/site:planner/site:lutino"/>
          <h1>{db:info/db:title}</h1>
          <p><a href="index.html">Open the CEFR Dashboard</a></p>
        </header>
        <main class="band">
          <section class="how">
            <xsl:apply-templates select="db:para"/>
            <label>Your name<input id="reviewer" name="reviewer" autocomplete="name"/></label>
            <div class="toolbar">
              <button class="button" id="copy">Copy my comments</button>
              <button class="button" data-print="">Print all three parts</button>
            </div>
            <p class="aside" id="message" role="status"/>
          </section>
          <xsl:apply-templates select="site:review-part"/>
        </main>
        <xsl:apply-templates select="/site:planner/site:colophon"/>
      </body>
    </html>
  </xsl:template>

  <xsl:template match="site:review-part">
    <section class="review-part" id="{@name}">
      <h2>{count(preceding-sibling::site:review-part) + 1}. {db:title}</h2>
      <xsl:apply-templates select="db:para"/>
      <button class="button" data-print="{@name}">Print this part</button>
      <xsl:apply-templates select="* except (db:title, db:para)"/>
    </section>
  </xsl:template>

  <!-- ── what the reviewer fills in ────────────────────────────────────── -->

  <xsl:template name="judgement">
    <xsl:param name="name" as="xs:string"/>
    <xsl:param name="about" as="xs:string"/>
    <div class="judgement" data-about="{$about}">
      <div role="radiogroup" aria-label="{$about}">
        <label><input type="radio" name="{$name}" value="Right"/> Right</label>
        <label><input type="radio" name="{$name}" value="Change"/> Change</label>
      </div>
      <xsl:call-template name="comment">
        <xsl:with-param name="name" select="$name"/>
        <xsl:with-param name="about" select="$about"/>
      </xsl:call-template>
    </div>
  </xsl:template>

  <xsl:template name="comment">
    <xsl:param name="name" as="xs:string"/>
    <xsl:param name="about" as="xs:string"/>
    <textarea name="{$name}-comment" rows="2" aria-label="Comment on {$about}" placeholder="Comment"/>
  </xsl:template>

  <!-- ── 1. summaries, each with the descriptors it was written from ───── -->

  <xsl:template match="site:summaries-to-review">
    <xsl:for-each select="$framework/cefr:summaries/cefr:summary">
      <h3 class="level">{@level}</h3>
      <xsl:for-each select="cefr:in">
        <xsl:variable name="skill" select="$skills[@name = current()/@skill]"/>
        <article class="to-review {@skill}">
          <h4>{../@level}, {lower-case($skill/cefr:title)}</h4>
          <div class="can-and-not-yet">
            <xsl:apply-templates select="cefr:can, cefr:not-yet" mode="review"/>
          </div>
          <xsl:call-template name="judgement">
            <xsl:with-param name="name" select="'summary-' || ../@level || '-' || @skill"/>
            <xsl:with-param name="about" select="../@level || ', ' || lower-case($skill/cefr:title)"/>
          </xsl:call-template>
        </article>
      </xsl:for-each>
    </xsl:for-each>
  </xsl:template>

  <xsl:template match="cefr:in/cefr:can | cefr:in/cefr:not-yet" mode="review">
    <div>
      <p><b>{if (self::cefr:can) then 'Can' else 'Not yet'}</b> {.}</p>
      <ul class="sources">
        <xsl:for-each select="key('descriptor', tokenize(@source))">
          <li>
            <span class="number">{@level}</span>
            <xsl:text> </xsl:text>
            <xsl:apply-templates select="."/>
          </li>
        </xsl:for-each>
      </ul>
    </div>
  </xsl:template>

  <!-- ── 2. themes, as the planner shows them ──────────────────────────── -->

  <xsl:template match="site:themes-to-review">
    <xsl:for-each select="key('book', @book)/course:theme">
      <div class="to-review">
        <xsl:apply-templates select="."/>
        <xsl:call-template name="judgement">
          <xsl:with-param name="name" select="'theme-' || @n"/>
          <xsl:with-param name="about" select="'Theme ' || @n || ', units ' || string-join(course:unit/@n, ' and ')"/>
        </xsl:call-template>
      </div>
    </xsl:for-each>
  </xsl:template>

  <!-- ── 3. conditions, by scale ───────────────────────────────────────── -->

  <xsl:template match="site:conditions-to-review">
    <div class="choices" id="language">
      <button data-value="en">English</button>
      <button data-value="fr" lang="fr">Français</button>
      <button data-value="both">Both</button>
    </div>
    <xsl:for-each select="$skills">
      <h3 class="level">{cefr:title}</h3>
      <xsl:for-each select="cefr:scales-of(.)[.//cefr:condition]">
        <xsl:variable name="title" select="cefr:title[@xml:lang = 'en']"/>
        <article class="to-review">
          <h4>{$title}</h4>
          <xsl:for-each select="cefr:descriptor[.//cefr:condition]">
            <label class="tick">
              <!-- a condition may be marked in one language only -->
              <xsl:attribute name="data-marked" select="cefr:can[cefr:condition]/@xml:lang"/>
              <input type="checkbox" name="condition-{@n}" data-about="#{@n}, {@level}: wrong highlight"/>
              <b>{@level}</b>
              <xsl:apply-templates select="."/>
            </label>
          </xsl:for-each>
          <xsl:call-template name="comment">
            <xsl:with-param name="name" select="'scale-' || @xml:id"/>
            <xsl:with-param name="about" select="string($title)"/>
          </xsl:call-template>
        </article>
      </xsl:for-each>
    </xsl:for-each>
  </xsl:template>

</xsl:stylesheet>
