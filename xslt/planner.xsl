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

  <!-- Makes the planner from xml/planner.xml (with XInclude):

         index.html              the page: page.xsl, docbook.xsl, cefr.xsl, course.xsl;
                                 layout.xsl breaks its lines
         review.html             the page for reviewers: review.xsl
         feed.xml                the changes, as RSS 2.0: feed.xsl
         data/*.json             the same content for the scripts: json.xsl

       XSLT 3.0; tested with Saxon-HE 12. Run it with: python build.py -->

  <xsl:include href="page.xsl"/>
  <xsl:include href="docbook.xsl"/>
  <xsl:include href="cefr.xsl"/>
  <xsl:include href="course.xsl"/>
  <xsl:include href="review.xsl"/>
  <xsl:include href="json.xsl"/>
  <xsl:include href="companion.xsl"/>
  <xsl:include href="feed.xsl"/>
  <xsl:include href="layout.xsl"/>

  <!-- An element nobody wrote a template for is a mistake, not something to skip. -->
  <xsl:mode on-no-match="fail"/>
  <xsl:template match="text()">{.}</xsl:template>

  <xsl:output method="html" html-version="5.0" encoding="UTF-8" indent="no" include-content-type="no"/>
  <xsl:output name="feed" method="xml" encoding="UTF-8" indent="yes"/>
  <xsl:output name="json" method="text" encoding="UTF-8"/>

  <xsl:strip-space elements="*"/>
  <xsl:preserve-space elements="cefr:can cefr:not-yet db:para course:reason"/>

  <xsl:key name="descriptor" match="cefr:descriptor" use="@n"/>
  <xsl:key name="book" match="course:book" use="@code"/>

  <xsl:template match="/">
    <xsl:variable name="page">
      <xsl:apply-templates select="site:planner"/>
    </xsl:variable>
    <xsl:apply-templates select="$page" mode="layout"/>

    <xsl:variable name="review">
      <xsl:apply-templates select="site:planner/site:review"/>
    </xsl:variable>
    <xsl:result-document href="review.html">
      <xsl:apply-templates select="$review" mode="layout"/>
    </xsl:result-document>

    <xsl:result-document href="feed.xml" format="feed">
      <xsl:apply-templates select="site:planner/site:changes"/>
    </xsl:result-document>

    <xsl:variable name="content" select="site:planner/site:content"/>
    <xsl:result-document href="data/descriptors.json" format="json">
      <xsl:call-template name="descriptors-json">
        <xsl:with-param name="framework" select="$content/cefr:framework"/>
      </xsl:call-template>
    </xsl:result-document>
    <xsl:result-document href="data/planner.json" format="json">
      <xsl:call-template name="planner-json">
        <xsl:with-param name="content" select="$content"/>
      </xsl:call-template>
    </xsl:result-document>
    <xsl:result-document href="data/companion.json" format="json">
      <xsl:call-template name="companion-json">
        <xsl:with-param name="companion" select="site:planner/site:companion"/>
      </xsl:call-template>
    </xsl:result-document>
    <xsl:result-document href="data/synonyms.json" format="json">
      <xsl:call-template name="synonyms-json">
        <xsl:with-param name="synonyms" select="$content/lexicon:synonyms"/>
      </xsl:call-template>
    </xsl:result-document>
  </xsl:template>

</xsl:stylesheet>
