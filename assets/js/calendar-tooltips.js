/**
 * Accessibility fixes for Event Organiser's calendar tooltips (qTip2).
 *
 * Event Organiser attaches a qTip2 tooltip to each calendar event on hover.
 * Out of the box, the tooltip:
 * - is announced as an alert/live region instead of a tooltip;
 * - never appears for keyboard users;
 * - can't be dismissed with the Escape key.
 *
 * These fixes used to be patched into Event Organiser's own files, where
 * plugin updates overwrote them. Everything here is delegated from the
 * document, so it doesn't depend on load order relative to the calendar.
 */
( function( $ ) {
	if ( ! $ ) {
		return;
	}

	// Calendar events that have a qTip attached.
	var targetSelector = '.eo-fullcalendar [data-hasqtip]';

	// Event Organiser's calendar tooltips (see 'style.classes' in frontend.js).
	var tooltipSelector = '.qtip.qtip-eo';

	var hasQtip = function( el ) {
		return $.fn.qtip && $( el ).data( 'qtip' );
	};

	/*
	 * Replace qTip's live-region semantics with tooltip semantics.
	 *
	 * qTip renders with role="alert", aria-live and a self-referencing
	 * aria-describedby. It already links the target to the tooltip with
	 * aria-describedby and manages aria-hidden on show/hide, so leave those.
	 */
	var fixTooltipSemantics = function( tooltip ) {
		$( tooltip )
			.attr( 'role', 'tooltip' )
			.removeAttr( 'aria-live aria-atomic aria-describedby' )
			.find( '.qtip-content, .qtip-title' )
			.removeAttr( 'aria-atomic' );
	};

	$( document ).on( 'tooltiprender tooltipshow', tooltipSelector, function( e ) {
		// tooltip* events also bubble up from nested elements; only act on the tooltip itself.
		if ( e.target === this ) {
			fixTooltipSemantics( this );
		}
	} );

	// Show the tooltip when a calendar event receives keyboard focus...
	$( document ).on( 'focusin.bpeoTooltip', targetSelector, function() {
		if ( hasQtip( this ) ) {
			$( this ).qtip( 'show' );
		}
	} );

	// ...and hide it when focus leaves.
	$( document ).on( 'focusout.bpeoTooltip', targetSelector, function() {
		if ( hasQtip( this ) ) {
			$( this ).qtip( 'hide' );
		}
	} );

	/*
	 * Escape dismisses any visible calendar tooltip, wherever focus is.
	 *
	 * WCAG 1.4.13 requires hover-triggered content to be dismissible without
	 * moving the pointer, and the mouse user's focus is usually elsewhere on
	 * the page, so this can't be bound to the event element itself.
	 */
	$( document ).on( 'keydown.bpeoTooltip', function( e ) {
		if ( 'Escape' !== e.key && 'Esc' !== e.key && 27 !== e.keyCode ) {
			return;
		}

		// qTip sets aria-hidden="false" while a tooltip is shown.
		$( tooltipSelector ).filter( '[aria-hidden="false"]' ).each( function() {
			var api = $( this ).data( 'qtip' );
			if ( api && ! api.destroyed ) {
				api.hide( e );
			}
		} );
	} );
}( window.jQuery ) );
