package lila.core

class LilaismInitializationTest extends munit.FunSuite:

  test("shared future helpers initialize successfully"):
    val lilaism = lila.core.lilaism.Lilaism
    assertEquals(lilaism.funit.value.get.get, ())
    assertEquals(lilaism.fuTrue.value.get.get, true)
    assertEquals(lilaism.fuFalse.value.get.get, false)
    assert(lilaism.Future ne null)
    assert(lilaism.Promise ne null)
    assert(lilaism.Duration ne null)
    assert(lilaism.Show ne null)
    assert(lilaism.NonEmptyList ne null)
