$("body").on("click", ".sidebar-link", function () {
  if ($(this).hasClass("active")) {
  } else {
    if ($(this).hasClass("has-arrow")) {
      $(".sidebar-link").removeClass("active");
      $(".first-level").removeClass("in");
      $(this).addClass("active");
      $(this).next(".first-level").addClass("in");
    } else {
      $(this).addClass("active");
    }

    /*$(".sidebar-link").removeClass("active");
    if ($(this).hasClass("has-arrow")) {
      $(this).addClass("active");
      $(".first-level").removeClass("in");
      $(this).next(".first-level").addClass("in");
    } else {
      $(this).addClass("active");
    }*/
  }
});
