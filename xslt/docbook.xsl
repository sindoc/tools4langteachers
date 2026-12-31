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

  <!-- The little DocBook that the pages use: schema/planner.rnc lists it. -->

  <xsl:template match="db:info">
    <h2>{db:title}</h2>
  </xsl:template>

  <xsl:template match="db:section">
    <section>
      <xsl:apply-templates/>
    </section>
  </xsl:template>

  <xsl:template match="db:section/db:title">
    <h2>
      <xsl:apply-templates/>
    </h2>
  </xsl:template>

  <xsl:template match="db:simplesect">
    <section>
      <xsl:apply-templates/>
    </section>
  </xsl:template>

  <xsl:template match="db:simplesect/db:title">
    <h3>
      <xsl:apply-templates/>
    </h3>
  </xsl:template>

  <xsl:template match="db:para">
    <p>
      <xsl:apply-templates/>
    </p>
  </xsl:template>

  <xsl:template match="db:para[@role = 'aside']">
    <p class="aside">
      <xsl:apply-templates/>
    </p>
  </xsl:template>

  <xsl:template match="db:important">
    <div class="important">
      <xsl:apply-templates/>
    </div>
  </xsl:template>

  <xsl:template match="db:emphasis[@role = 'strong']">
    <b>
      <xsl:apply-templates/>
    </b>
  </xsl:template>

  <xsl:template match="db:phrase[@role = 'condition']">
    <mark>
      <xsl:apply-templates/>
    </mark>
  </xsl:template>

  <xsl:template match="db:filename">
    <code>
      <xsl:apply-templates/>
    </code>
  </xsl:template>

  <xsl:template match="db:link">
    <a href="{@xlink:href}">
      <xsl:apply-templates/>
    </a>
  </xsl:template>

</xsl:stylesheet>
