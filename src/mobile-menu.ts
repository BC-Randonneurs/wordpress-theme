/*
 * Workaround for WordPress Navigation Block showing all submenus expanded in
 * the mobile overlay menu. Collapses them by default and toggles on click.
 * https://github.com/WordPress/gutenberg/issues/38599#issuecomment-1915201441
 * Upstream fix tracked in https://github.com/WordPress/gutenberg/issues/39142
 */
jQuery(($) => {
  $('.wp-block-navigation-submenu__toggle').on('click', function (this: HTMLElement) {
    const li = $(this).parent();

    const isActive =
      li.hasClass('ddl-active') ||
      li.find('.ddl-active').length !== 0 ||
      li.find('.wp-block-navigation-submenu').is(':visible');

    if (isActive) {
      li.removeClass('ddl-active');
      li.children().find('.ddl-active').removeClass('ddl-active');
      li.children('.wp-block-navigation-submenu').slideUp();
    } else {
      li.addClass('ddl-active');
      li.children('.wp-block-navigation-submenu').slideDown();
    }
  });
});
