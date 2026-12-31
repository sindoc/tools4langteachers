<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="3.0"
                xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
                xmlns:xs="http://www.w3.org/2001/XMLSchema"
                xmlns:db="http://docbook.org/ns/docbook"
                xmlns:site="https://sindoc.github.io/tools4langteachers/ns/site"
                xmlns:xlink="http://www.w3.org/1999/xlink"
                xmlns:atom="http://www.w3.org/2005/Atom"
                xmlns:media="http://search.yahoo.com/mrss/"
                xmlns:content="http://purl.org/rss/1.0/modules/content/"
                exclude-result-prefixes="xs db site xlink"
                expand-text="yes">

  <!-- feed.xml: the changes as RSS 2.0, https://www.rssboard.org/rss-specification
       An item with pictures has them three times, for any reader: the first as its enclosure, all of
       them as media:content (Media RSS), and all of them in content:encoded, the text as HTML. -->

  <!-- From build.py, for every picture: name, bytes, width, height; between pictures a | -->
  <xsl:param name="pictures" as="xs:string" select="''"/>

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
      <xsl:for-each select="site:picture[1]">
        <enclosure url="{$home}{@src}" length="{site:measure(@src)[2]}" type="image/png"/>
      </xsl:for-each>
      <xsl:if test="site:picture">
        <xsl:variable name="html">
          <xsl:for-each select="db:para">
            <p xsl:exclude-result-prefixes="#all">{normalize-space()}</p>
          </xsl:for-each>
          <xsl:for-each select="site:picture">
            <xsl:variable name="size" select="site:measure(@src)"/>
            <h3 xsl:exclude-result-prefixes="#all">{db:title}</h3>
            <p xsl:exclude-result-prefixes="#all">{normalize-space(db:para)}</p>
            <p xsl:exclude-result-prefixes="#all"><a href="{../@xlink:href}"><img src="{$home}{@src}" width="{$size[3]}" height="{$size[4]}" alt="{db:title}" style="max-width:100%;height:auto"/></a></p>
          </xsl:for-each>
        </xsl:variable>
        <content:encoded>{serialize($html, map {'method': 'xml', 'omit-xml-declaration': true(), 'indent': false()})}</content:encoded>
      </xsl:if>
      <xsl:for-each select="site:picture">
        <xsl:variable name="size" select="site:measure(@src)"/>
        <media:content url="{$home}{@src}" fileSize="{$size[2]}" type="image/png" medium="image" width="{$size[3]}" height="{$size[4]}">
          <media:title>{db:title}</media:title>
          <media:description>{normalize-space(db:para)}</media:description>
        </media:content>
      </xsl:for-each>
    </item>
  </xsl:template>

  <xsl:function name="site:measure" as="xs:string+">
    <xsl:param name="src" as="xs:string"/>
    <xsl:variable name="found" select="tokenize($pictures, '\|')[starts-with(., $src || ' ')]"/>
    <xsl:if test="empty($found)">
      <xsl:message terminate="yes">There is no picture web/{$src}, for xml/changes.xml.</xsl:message>
    </xsl:if>
    <xsl:sequence select="tokenize($found)"/>
  </xsl:function>

  <!-- Thu, 31 Dec 2026 08:30:06 GMT -->
  <xsl:function name="site:rss-date" as="xs:string">
    <xsl:param name="date" as="xs:string"/>
    <xsl:sequence select="format-dateTime(xs:dateTime($date), '[FNn,*-3], [D01] [MNn,*-3] [Y0001] [H01]:[m01]:[s01] GMT', 'en', (), ())"/>
  </xsl:function>

</xsl:stylesheet>
