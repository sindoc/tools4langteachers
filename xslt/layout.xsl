<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="3.0"
                xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
                xmlns:xs="http://www.w3.org/2001/XMLSchema"
                xmlns:layout="https://sindoc.github.io/tools4langteachers/ns/layout"
                exclude-result-prefixes="#all"
                expand-text="yes">

  <!-- Lays out the finished page for people who read its source: elements that only hold other
       elements get a line for each child; elements with text stay on one line, so that no
       white space is added where a reader would see it. -->

  <xsl:mode name="layout" on-no-match="shallow-copy"/>

  <xsl:variable name="layout:inline" as="xs:string+" select="'a', 'b', 'code', 'mark', 'small', 'span', 'button', 'label'"/>

  <xsl:template match="*[*][not(local-name() = $layout:inline)][not(text()[normalize-space()])]" mode="layout">
    <xsl:param name="margin" as="xs:string" select="'&#10;'"/>
    <xsl:copy>
      <xsl:copy-of select="@*"/>
      <xsl:for-each select="* | comment()">
        <!-- a blank line around the large parts -->
        <xsl:if test="self::*:main or self::*:header or parent::*:main or self::*:article">{'&#10;'}</xsl:if>
        <xsl:text>{$margin}  </xsl:text>
        <xsl:apply-templates select="." mode="layout">
          <xsl:with-param name="margin" select="$margin || '  '"/>
        </xsl:apply-templates>
      </xsl:for-each>
      <xsl:text>{$margin}</xsl:text>
    </xsl:copy>
  </xsl:template>

</xsl:stylesheet>
