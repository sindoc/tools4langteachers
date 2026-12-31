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

  <!-- Levels, scales and descriptors. js/descriptors.js writes the same HTML for the parts
       of the page that change. -->

  <!-- "Can ... if ..." in both languages, then its number in the CEFR spreadsheet -->
  <xsl:template match="cefr:descriptor">
    <span class="descriptor">
      <xsl:apply-templates select="cefr:can"/>
      <xsl:if test="@high = 'true'">
        <xsl:text> </xsl:text>
        <span class="number">High B2</span>
      </xsl:if>
      <xsl:text> </xsl:text>
      <span class="number">#{@n}</span>
    </span>
  </xsl:template>

  <xsl:template match="cefr:can">
    <span lang="{@xml:lang}">
      <xsl:apply-templates/>
    </span>
  </xsl:template>

  <xsl:template match="cefr:condition">
    <mark>
      <xsl:apply-templates/>
    </mark>
  </xsl:template>

  <!-- The scales of a skill, in the order of the CEFR spreadsheet -->
  <xsl:function name="cefr:scales-of" as="element(cefr:scale)*">
    <xsl:param name="skill" as="element(cefr:skill)"/>
    <xsl:sequence select="$skill/ancestor::cefr:framework/cefr:scales[@skill = $skill/@name]/cefr:activity/cefr:scale
                          => sort((), function($scale) { $scale/*/@n ! xs:integer(.) => min() })"/>
  </xsl:function>

  <!-- "Pre-A1" is too wide for a narrow step: let it break after the hyphen -->
  <xsl:function name="cefr:breakable" as="node()+">
    <xsl:param name="level" as="xs:string"/>
    <xsl:analyze-string select="$level" regex="-">
      <xsl:matching-substring>-<br/></xsl:matching-substring>
      <xsl:non-matching-substring>{.}</xsl:non-matching-substring>
    </xsl:analyze-string>
  </xsl:function>

</xsl:stylesheet>
