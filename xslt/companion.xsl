<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="3.0"
                xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
                xmlns:xs="http://www.w3.org/2001/XMLSchema"
                xmlns:site="https://sindoc.github.io/tools4langteachers/ns/site"
                xmlns:cefr="https://sindoc.github.io/tools4langteachers/ns/cefr"
                xmlns="http://www.w3.org/2005/xpath-functions"
                exclude-result-prefixes="#all"
                expand-text="yes">

  <!-- companion.json, for js/companion.js and narrate.py:
         lines          every sentence that can be spoken, by the name of its recording
         walkthroughs   for each tab its steps; a line is a name, or a topic for which
                        js/walkthrough.js finds the name from the student or the level -->

  <xsl:template name="companion-json">
    <xsl:param name="companion" as="element(site:companion)"/>
    <xsl:variable name="json">
      <map>
        <map key="lines">
          <xsl:for-each select="$classroom-skills">
            <xsl:variable name="skill" select="."/>
            <xsl:for-each select="$levels">
              <string key="placed-{$skill/@name}-{site:slug(@code)}">{$skill/cefr:title} is set at {@code}.</string>
            </xsl:for-each>
          </xsl:for-each>
          <xsl:for-each select="$companion//(site:check | site:fit | site:plus | site:goals | site:goals-reached
                                             | site:who | site:teach | site:language | site:lesson | site:say)">
            <string key="{site:line(.)}">{normalize-space()}</string>
          </xsl:for-each>
        </map>
        <map key="walkthroughs">
          <xsl:for-each select="$companion/site:walkthrough">
            <map key="{@page}">
              <string key="title">{@title}</string>
              <array key="steps">
                <xsl:for-each select="site:step">
                  <map>
                    <string key="at">{@at}</string>
                    <array key="lines">
                      <xsl:apply-templates select="*" mode="json"/>
                    </array>
                  </map>
                </xsl:for-each>
              </array>
            </map>
          </xsl:for-each>
        </map>
      </map>
    </xsl:variable>
    <xsl:sequence select="xml-to-json($json, map { 'indent': true() })"/>
  </xsl:template>

  <xsl:template match="site:say" mode="json">
    <string>{site:line(.)}</string>
  </xsl:template>

  <xsl:template match="site:about" mode="json">
    <map>
      <string key="topic">{@topic}</string>
      <xsl:if test="@skill">
        <string key="skill">{@skill}</string>
      </xsl:if>
    </map>
  </xsl:template>

  <!-- "teach-b1-speaking", "fit-at", "student-1-1": also the name of the recording -->
  <xsl:function name="site:line" as="xs:string">
    <xsl:param name="spoken" as="element()"/>
    <xsl:sequence select="
      if ($spoken/self::site:say)
      then string-join(($spoken/ancestor::site:walkthrough/@page,
                        count($spoken/../preceding-sibling::site:step) + 1,
                        count($spoken/preceding-sibling::site:say) + 1), '-')
      else string-join((local-name($spoken),
                        $spoken/parent::site:guidance/@level ! site:slug(.),
                        $spoken/(@skill, @when)), '-')"/>
  </xsl:function>

  <!-- "B1+" is "b1plus" in the name of a file -->
  <xsl:function name="site:slug" as="xs:string">
    <xsl:param name="level" as="xs:string"/>
    <xsl:sequence select="lower-case($level) => replace('\+', 'plus')"/>
  </xsl:function>

</xsl:stylesheet>
