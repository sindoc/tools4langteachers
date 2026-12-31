<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="3.0"
                xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
                xmlns:xs="http://www.w3.org/2001/XMLSchema"
                xmlns:site="https://sindoc.github.io/tools4langteachers/ns/site"
                xmlns:cefr="https://sindoc.github.io/tools4langteachers/ns/cefr"
                xmlns:course="https://sindoc.github.io/tools4langteachers/ns/course"
                exclude-result-prefixes="#all"
                expand-text="yes">

  <!-- What a grammar cannot check: that the files agree with each other.
       Writes one line for each mistake, and ends with an error if there is any. -->

  <xsl:output method="text"/>
  <xsl:strip-space elements="*"/>

  <xsl:key name="descriptor" match="cefr:descriptor" use="@n"/>
  <xsl:key name="numbered" match="cefr:descriptor | cefr:no-descriptor" use="@n"/>
  <xsl:key name="book" match="course:book" use="@code"/>

  <xsl:mode on-no-match="shallow-skip"/>

  <xsl:template match="/">
    <xsl:variable name="mistakes" as="xs:string*">
      <xsl:apply-templates/>
    </xsl:variable>
    <xsl:if test="exists($mistakes)">
      <xsl:message terminate="yes">{string-join($mistakes, '&#10;')}</xsl:message>
    </xsl:if>
  </xsl:template>

  <xsl:template match="cefr:descriptor | cefr:no-descriptor">
    <xsl:if test="count(key('numbered', @n)) gt 1">
      <xsl:sequence select="'Descriptor ' || @n || ' is there more than once.'"/>
    </xsl:if>
  </xsl:template>

  <xsl:template match="cefr:summary/cefr:in/*">
    <xsl:for-each select="tokenize(@source)[empty(key('descriptor', ., root(current())))]">
      <xsl:sequence select="'A summary has a source that does not exist: ' || . || '.'"/>
    </xsl:for-each>
  </xsl:template>

  <xsl:template match="cefr:skill[@overall]">
    <xsl:if test="not(@overall = ../../cefr:scales/cefr:activity/cefr:scale/@xml:id)">
      <xsl:sequence select="'Skill ' || @name || ' has no scale ' || @overall || '.'"/>
    </xsl:if>
  </xsl:template>

  <!-- A writing project needs three goals for writing (or, for a summary, mediation), each at a higher level than the one before. -->
  <xsl:template match="course:project">
    <xsl:variable name="where" select="'Theme ' || ../@n || ': '"/>
    <xsl:variable name="goals" select="course:goal ! key('descriptor', @descriptor)"/>
    <xsl:variable name="levels" select="/site:planner/site:content/cefr:framework/cefr:levels/cefr:level/@code/string()"/>
    <xsl:variable name="ranks" select="$goals ! index-of($levels, @level)"/>
    <xsl:if test="count($goals) ne 3">
      <xsl:sequence select="$where || 'a goal is not a descriptor.'"/>
    </xsl:if>
    <xsl:if test="some $goal in $goals satisfies not($goal/ancestor::cefr:scales/@skill = ('writing', 'mediation'))">
      <xsl:sequence select="$where || 'a goal is about neither writing nor mediation.'"/>
    </xsl:if>
    <xsl:if test="some $i in 2 to count($ranks) satisfies $ranks[$i] le $ranks[$i - 1]">
      <xsl:sequence select="$where || 'the goals do not go up: ' || string-join($goals/@level, ', ') || '.'"/>
    </xsl:if>
  </xsl:template>

  <!-- Feed readers know a change by its id, and expect the newest first. -->
  <xsl:template match="site:change">
    <xsl:if test="@id = preceding-sibling::site:change/@id">
      <xsl:sequence select="'There is more than one change ' || @id || '.'"/>
    </xsl:if>
    <xsl:if test="preceding-sibling::site:change[1]/xs:dateTime(@date) le xs:dateTime(@date)">
      <xsl:sequence select="'Change ' || @id || ' is not older than the one above it.'"/>
    </xsl:if>
  </xsl:template>

  <xsl:template match="*[@book]">
    <xsl:if test="empty(key('book', @book))">
      <xsl:sequence select="'There is no book ' || @book || ', in ' || name() || '.'"/>
    </xsl:if>
    <xsl:apply-templates/>
  </xsl:template>

  <xsl:template match="course:taught" priority="1">
    <xsl:variable name="units" select="key('book', @book)//course:unit/@n/xs:integer(.)"/>
    <xsl:variable name="named" select="tokenize(@unit, '-') ! xs:integer(.)"/>
    <xsl:if test="not($named = $units) or (some $n in $named satisfies not($n = $units))">
      <xsl:sequence select="'There is no unit ' || @unit || ' in ' || @book || ': ' || normalize-space(..) || '.'"/>
    </xsl:if>
  </xsl:template>

</xsl:stylesheet>
