<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="3.0"
                xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
                xmlns:xs="http://www.w3.org/2001/XMLSchema"
                xmlns:db="http://docbook.org/ns/docbook"
                xmlns:site="https://sindoc.github.io/tools4langteachers/ns/site"
                xmlns:cefr="https://sindoc.github.io/tools4langteachers/ns/cefr"
                xmlns:course="https://sindoc.github.io/tools4langteachers/ns/course"
                xmlns:lexicon="https://sindoc.github.io/tools4langteachers/ns/lexicon"
                exclude-result-prefixes="#all"
                expand-text="yes">

  <!-- A course book against the CEFR and the Core Inventory. -->

  <!-- How the grammar of a unit compares with the level of its book -->
  <xsl:function name="course:fit" as="xs:string">
    <xsl:param name="unit" as="element(course:unit)"/>
    <xsl:variable name="levels" select="tokenize($unit/course:grammar/@level)"/>
    <xsl:variable name="book" select="$unit/ancestor::course:book/@level"/>
    <xsl:sequence select="if (empty($levels)) then 'unlisted'
                          else if (every $level in $levels satisfies $level = $book) then 'on-level'
                          else if ($levels = $book) then 'mixed'
                          else 'review'"/>
  </xsl:function>

  <!-- "OD4 U14–17, OD5 U1": the book is said once for units that follow each other -->
  <xsl:function name="course:where-taught" as="xs:string">
    <xsl:param name="point" as="element(course:point)"/>
    <xsl:value-of separator=", ">
      <xsl:for-each select="$point/course:taught">
        <xsl:sequence select="string-join((
            @book[not(. = current()/preceding-sibling::course:taught[1]/@book)],
            'U' || translate(@unit, '-', '–'),
            @as), ' ')"/>
      </xsl:for-each>
    </xsl:value-of>
  </xsl:function>

  <xsl:template match="course:point">
    <li>
      <xsl:apply-templates select="text() ! normalize-space()"/>
      <xsl:where-populated>
        <span>{course:where-taught(.)}</span>
      </xsl:where-populated>
    </li>
  </xsl:template>
  <xsl:template match=".[. instance of xs:string]">{.}</xsl:template>

  <!-- ── eighteen units at a glance ────────────────────────────────────── -->

  <xsl:template match="site:unit-map">
    <xsl:variable name="units" select="key('book', @book)//course:unit"/>
    <div class="unit-map" id="{lower-case(@book)}-map">
      <xsl:for-each select="$units">
        <div class="{course:fit(.)}" title="Unit {@n}: {course:grammar}">{@n}</div>
      </xsl:for-each>
    </div>
    <div class="key">
      <xsl:for-each select="site:key">
        <span><b>{count($units[course:fit(.) = current()/@for])}</b> {.}</span>
      </xsl:for-each>
    </div>
  </xsl:template>

  <!-- ── inventory grammar that the book does not teach ────────────────── -->

  <xsl:template match="site:grammar-gaps">
    <xsl:variable name="points" select="/site:planner/site:content/course:inventory
                                        /course:language[@level = current()/@level]
                                        /course:grammar/course:point[not(course:taught/@book = current()/@book)]"/>
    <div class="lists" id="{lower-case(@book)}-gaps">
      <section>
        <h3>{site:covered}</h3>
        <ul>
          <xsl:apply-templates select="$points[course:taught]"/>
        </ul>
      </section>
      <section>
        <h3>{site:missing}</h3>
        <ul>
          <xsl:apply-templates select="$points[not(course:taught)]"/>
        </ul>
      </section>
    </div>
  </xsl:template>

  <!-- ── themes: two units and a writing project ───────────────────────── -->

  <xsl:template match="site:themes">
    <div id="{lower-case(@book)}-themes">
      <xsl:apply-templates select="key('book', @book)/course:theme"/>
    </div>
  </xsl:template>

  <xsl:template match="course:theme">
    <article class="theme">
      <h3>{@n}. {course:question}</h3>
      <div class="units">
        <xsl:apply-templates select="course:unit"/>
      </div>
      <xsl:apply-templates select="course:project"/>
    </article>
  </xsl:template>

  <xsl:template match="course:unit">
    <div>
      <h4>Unit {@n}: {course:title}</h4>
      <dl>
        <dt>Grammar</dt>
        <dd><b>{course:grammar}</b> ({(course:grammar/@level ! translate(., ' ', '–'), 'Not listed')[1]})</dd>
        <dt>Speaking</dt>
        <dd>{course:speaking}</dd>
        <dt>Reading</dt>
        <dd>{course:reading/@genre}; {lower-case(course:reading)}</dd>
      </dl>
    </div>
  </xsl:template>

  <xsl:template match="course:project">
    <h4 class="project">
      <xsl:text>Writing project: {lower-case(course:title)}</xsl:text>
      <xsl:if test="@match = 'nearest'">
        <xsl:text> </xsl:text>
        <span class="number">(nearest CEFR match)</span>
      </xsl:if>
    </h4>
    <div class="goals-by-aim">
      <xsl:apply-templates select="course:goal"/>
    </div>
  </xsl:template>

  <xsl:template match="course:goal">
    <xsl:variable name="descriptor" select="key('descriptor', @descriptor)"/>
    <xsl:variable name="aim" select="map { 'easier': 'Easier', 'on-level': 'On level', 'harder': 'Harder' }"/>
    <div class="{@aim}">
      <h4>{$aim(@aim)}, {$descriptor/@level}</h4>
      <xsl:apply-templates select="$descriptor"/>
    </div>
  </xsl:template>

  <!-- ── the grammar of another book ───────────────────────────────────── -->

  <xsl:template match="site:book-grammar">
    <details>
      <summary>{db:title}</summary>
      <xsl:apply-templates select="db:para"/>
      <ol>
        <xsl:for-each select="key('book', @book)//course:unit">
          <li>{course:grammar}</li>
        </xsl:for-each>
      </ol>
    </details>
  </xsl:template>

</xsl:stylesheet>
