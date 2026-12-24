package lila.i18n

import play.api.i18n.Lang
import scalalib.model.{ LangTag, Language }

import scala.collection.immutable.SeqMap

import lila.core.i18n.{ fixJavaLanguage, toLanguage }

object LangList extends lila.core.i18n.LangList:

  private[i18n] val all: SeqMap[Lang, String] = SeqMap(
    Lang("en", "US") -> "English",
  )

  private[i18n] val defaultRegions = Map[String, Lang](
    "de" -> Lang("de", "DE"),
    "en" -> Lang("en", "US"),
    "pt" -> Lang("pt", "BR"),
    "zh" -> Lang("zh", "CN")
  )

  def removeRegion(lang: Lang): Lang =
    defaultRegions.get(lang.language) | lang

  lazy val popular: List[Lang] =
    // 20/11/2026 based on db.user4.aggregate([{$match:{seenAt:{$gt:new Date(Date.now() - 1000 * 3600 * 24 * 30 * 3)}}},{$sortByCount:'$lang'},{$group:{_id:null, langs:{$push:'$_id'}}}])
    val langs: Map[Lang, Int] =
      "en-US"
        .split(' ')
        .flatMap(Lang.get)
        .zipWithIndex
        .toMap
    all.keys.toList.sortBy(l => langs.getOrElse(l, Int.MaxValue))

  lazy val popularNoRegion: List[Lang] = popular.collect:
    case l if defaultRegions.get(l.language).forall(_ == l) => l

  private lazy val allLanguages: List[Language] = popularNoRegion.map(fixJavaLanguage)
  lazy val popularLanguages: List[Language] = allLanguages.take(20)
  lazy val popularAlternateLanguages: List[Language] = allLanguages.drop(1).take(20)

  def name(lang: Lang): String = all.getOrElse(lang, lang.code)
  def name(tag: LangTag): String = tag.toLang.fold(tag.value)(name)

  def nameByStr(str: String): String = LangPicker.byStr(str).fold(str)(name)
  def nameByLanguage(l: Language): String = nameByStr(l.value)

  lazy val languageChoices: List[(Language, String)] = all.view
    .map: (l, name) =>
      toLanguage(l) -> name
    .toList
    .distinctBy(_._1)

  lazy val popularLanguageChoices: List[(Language, String)] =
    popularNoRegion.flatMap: lang =>
      all.get(lang).map(toLanguage(lang) -> _)

  lazy val allChoices: List[(String, String)] = all.view
    .map: (l, name) =>
      l.code -> name
    .toList

  lazy val allLanguagesForm = new LangForm:
    val choices = languageChoices
    val mapping = languageMapping(choices)

  lazy val popularLanguagesForm = new LangForm:
    val choices = popularLanguageChoices
    val mapping = languageMapping(choices)

  private def languageMapping(choices: List[(Language, String)]): play.api.data.Mapping[Language] =
    play.api.data.Forms.text.verifying(l => choices.exists(_._1.value == l)).transform(Language(_), _.value)
