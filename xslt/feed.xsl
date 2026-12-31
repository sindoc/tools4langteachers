<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="3.0"
                xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
                xmlns:xs="http://www.w3.org/2001/XMLSchema"
                xmlns:db="http://docbook.org/ns/docbook"
                xmlns:site="https://sindoc.github.io/tools4langteachers/ns/site"
                xmlns:xlink="http://www.w3.org/1999/xlink"
                xmlns:atom="http://www.w3.org/2005/Atom"
                exclude-result-prefixes="xs db site xlink"
                expand-text="yes">

  <!-- feed.xml: the changes as RSS 2.0, https://www.rssboard.org/rss-specification -->

  <xsl:variable name="home" as="xs:string" select="'https://sindoc.github.io/tools4langteachers/'"/>

  <xsl:template match="site:changes">
    <rss version="2.0">
      <channel>
        <title>{db:title}</title>
        <link>{$home}</link>
        <description>{normalize-space(db:para)}</description>
        <language>en</language>
        <lastBuildDate>{site:rss-date(site:change[1]/@date)}</lastBuildDate>
        <docs>https://www.rssboard.org/rss-specification</docs>
        <atom:link href="{$home}feed.xml" rel="self" type="application/rss+xml"/>
        <xsl:apply-templates select="site:change"/>
      </channel>
    </rss>
  </xsl:template>

  <xsl:template match="site:change">
    <item>
      <title>{@version ! ('Version ' || . || ': ')}{db:title}</title>
      <link>{@xlink:href}</link>
      <description>{string-join(db:para ! normalize-space(), ' ')}</description>
      <pubDate>{site:rss-date(@date)}</pubDate>
      <guid isPermaLink="false">tag:sindoc.github.io,2026:tools4langteachers/{@id}</guid>
    </item>
  </xsl:template>

  <!-- Thu, 31 Dec 2026 08:30:06 GMT -->
  <xsl:function name="site:rss-date" as="xs:string">
    <xsl:param name="date" as="xs:string"/>
    <xsl:sequence select="format-dateTime(xs:dateTime($date), '[FNn,*-3], [D01] [MNn,*-3] [Y0001] [H01]:[m01]:[s01] GMT', 'en', (), ())"/>
  </xsl:function>

</xsl:stylesheet>
