<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="3.0"
                xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
                xmlns:xs="http://www.w3.org/2001/XMLSchema"
                xmlns:db="http://docbook.org/ns/docbook"
                xmlns:site="https://sindoc.github.io/tools4langteachers/ns/site"
                xmlns:cefr="https://sindoc.github.io/tools4langteachers/ns/cefr"
                xmlns:course="https://sindoc.github.io/tools4langteachers/ns/course"
                xmlns:lexicon="https://sindoc.github.io/tools4langteachers/ns/lexicon"
                xmlns="http://www.w3.org/2005/xpath-functions"
                exclude-result-prefixes="#all"
                expand-text="yes">

  <!-- The content as JSON, for the scripts. The templates build the XML form of JSON that
       XPath defines (map, array, string ...), and xml-to-json() writes it. -->

  <xsl:mode name="json" on-no-match="fail"/>

  <!-- ── descriptors.json ──────────────────────────────────────────────── -->

  <xsl:template name="descriptors-json">
    <xsl:param name="framework" as="element(cefr:framework)"/>
    <xsl:variable name="json">
      <map>
        <array key="scales">
          <xsl:for-each select="$framework/cefr:skills/cefr:skill">
            <xsl:variable name="skill" select="."/>
            <xsl:for-each select="cefr:scales-of(.)">
              <map>
                <string key="id">{@xml:id}</string>
                <string key="skill">{$skill/@letter}</string>
                <xsl:apply-templates select="cefr:title" mode="json"/>
                <array key="descriptors">
                  <xsl:apply-templates select="cefr:descriptor | cefr:no-descriptor" mode="json"/>
                </array>
              </map>
            </xsl:for-each>
          </xsl:for-each>
        </array>
      </map>
    </xsl:variable>
    <xsl:sequence select="xml-to-json($json)"/>
  </xsl:template>

  <xsl:template match="cefr:scale/cefr:title" mode="json">
    <string key="{@xml:lang}">{.}</string>
  </xsl:template>

  <xsl:template match="cefr:descriptor | cefr:no-descriptor" mode="json">
    <map>
      <number key="n">{@n}</number>
      <string key="level">{@level}</string>
      <xsl:if test="@high = 'true'">
        <boolean key="high">true</boolean>
      </xsl:if>
      <xsl:if test="self::cefr:no-descriptor">
        <boolean key="none">true</boolean>
      </xsl:if>
      <xsl:apply-templates select="cefr:can | cefr:note" mode="json"/>
    </map>
  </xsl:template>

  <xsl:template match="cefr:can | cefr:note" mode="json">
    <string key="{@xml:lang}">{.}</string>
  </xsl:template>

  <!-- With conditions, the sentence is cut up: ["Can ... ", {"condition": "if ..."}, "."] -->
  <xsl:template match="cefr:can[cefr:condition]" mode="json">
    <array key="{@xml:lang}">
      <xsl:apply-templates mode="json"/>
    </array>
  </xsl:template>

  <xsl:template match="cefr:can/text()" mode="json">
    <string>{.}</string>
  </xsl:template>

  <xsl:template match="cefr:condition" mode="json">
    <map>
      <string key="condition">{.}</string>
    </map>
  </xsl:template>

  <!-- ── planner.json: levels, skills, summaries, what to teach ────────── -->

  <xsl:template name="planner-json">
    <xsl:param name="content" as="element(site:content)"/>
    <xsl:variable name="json">
      <map>
        <array key="levels">
          <xsl:apply-templates select="$content/cefr:framework/cefr:levels/cefr:level" mode="json"/>
        </array>
        <array key="skills">
          <xsl:apply-templates select="$content/cefr:framework/cefr:skills/cefr:skill" mode="json"/>
        </array>
        <map key="summaries">
          <xsl:apply-templates select="$content/cefr:framework/cefr:summaries/cefr:summary" mode="json"/>
        </map>
        <array key="books">
          <xsl:for-each select="$content/course:course/course:book">
            <map>
              <string key="code">{@code}</string>
              <string key="level">{@level}</string>
            </map>
          </xsl:for-each>
        </array>
        <map key="advice">
          <xsl:apply-templates select="$content/course:course/course:advice" mode="json"/>
        </map>
        <map key="language">
          <xsl:apply-templates select="$content/course:inventory/course:language" mode="json"/>
        </map>
      </map>
    </xsl:variable>
    <xsl:sequence select="xml-to-json($json, map { 'indent': true() })"/>
  </xsl:template>

  <xsl:template match="cefr:level" mode="json">
    <xsl:variable name="main" select="(../cefr:level[@code = current()/@stronger-half-of], .)[1]"/>
    <map>
      <string key="code">{@code}</string>
      <string key="main">{$main/@code}</string>
      <string key="band">{$main/cefr:band}</string>
      <string key="gist">{$main/cefr:gist}</string>
    </map>
  </xsl:template>

  <xsl:template match="cefr:skill" mode="json">
    <map>
      <string key="letter">{@letter}</string>
      <string key="name">{@name}</string>
      <string key="title">{cefr:title}</string>
      <boolean key="classroom">{@classroom = 'true'}</boolean>
      <xsl:if test="@overall">
        <string key="overall">{@overall}</string>
      </xsl:if>
    </map>
  </xsl:template>

  <xsl:template match="cefr:summary" mode="json">
    <map key="{@level}">
      <xsl:for-each select="cefr:in">
        <map key="{../../../cefr:skills/cefr:skill[@name = current()/@skill]/@letter}">
          <xsl:for-each select="cefr:can, cefr:not-yet">
            <map key="{if (self::cefr:can) then 'can' else 'notYet'}">
              <string key="text">{.}</string>
              <array key="source">
                <xsl:for-each select="tokenize(@source)">
                  <number>{.}</number>
                </xsl:for-each>
              </array>
            </map>
          </xsl:for-each>
        </map>
      </xsl:for-each>
    </map>
  </xsl:template>

  <xsl:template match="course:advice" mode="json">
    <map key="verdicts">
      <xsl:for-each select="course:verdict">
        <string key="{@when}">{.}</string>
      </xsl:for-each>
    </map>
    <array key="reasons">
      <xsl:for-each select="course:reason">
        <map>
          <string key="when">{@when}</string>
          <string key="before">{course:skills/preceding-sibling::text()}</string>
          <string key="after">{course:skills/following-sibling::text()}</string>
        </map>
      </xsl:for-each>
    </array>
  </xsl:template>

  <xsl:template match="course:language" mode="json">
    <map key="{@level}">
      <array key="grammar">
        <xsl:for-each select="course:grammar/course:point">
          <map>
            <string key="point">{normalize-space(string-join(text()))}</string>
            <xsl:if test="course:taught">
              <string key="taught">{course:where-taught(.)}</string>
            </xsl:if>
          </map>
        </xsl:for-each>
      </array>
      <xsl:for-each select="course:functions, course:linking, course:vocabulary, course:topics">
        <array key="{local-name()}">
          <xsl:for-each select="*">
            <string>{.}</string>
          </xsl:for-each>
        </array>
      </xsl:for-each>
    </map>
  </xsl:template>

  <!-- ── synonyms.json: see js/search.js ───────────────────────────────── -->

  <xsl:template name="synonyms-json">
    <xsl:param name="synonyms" as="element(lexicon:synonyms)"/>
    <xsl:variable name="json">
      <map>
        <xsl:for-each-group select="$synonyms/lexicon:topic/*[self::lexicon:same or self::lexicon:hint]" group-by="../@xml:lang">
          <array key="{current-grouping-key()}">
            <xsl:for-each select="current-group()">
              <map>
                <array key="typed">
                  <xsl:apply-templates select="lexicon:word | lexicon:typed" mode="json"/>
                </array>
                <array key="finds">
                  <xsl:apply-templates select="lexicon:word | lexicon:finds" mode="json"/>
                </array>
              </map>
            </xsl:for-each>
          </array>
        </xsl:for-each-group>
      </map>
    </xsl:variable>
    <xsl:sequence select="xml-to-json($json, map { 'indent': true() })"/>
  </xsl:template>

  <!-- A star stands for any ending. -->
  <xsl:template match="lexicon:*" mode="json">
    <string>{.}{'*'[current()/@ending = 'any']}</string>
  </xsl:template>

</xsl:stylesheet>
