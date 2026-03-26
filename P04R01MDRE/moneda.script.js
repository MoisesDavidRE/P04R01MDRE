$(document).ready(function() {
  const API_KEY = 'f8b9ca5879111e54f4a3368c';
  const HISTORY_LIMIT = 5;

  $('#themeSwitch').on('click', function() {
    $('body').toggleClass('dark-mode light-mode');
    
    const icon = $(this).find('i');
    if ($('body').hasClass('dark-mode')) {
      icon.removeClass('fa-sun').addClass('fa-moon');
    } else {
      icon.removeClass('fa-moon').addClass('fa-sun');
    }
  });

  $('#amount').on({
    'focus': function() {
      $(this).css('border-color', '#4caf50');
      $(this).parent().addClass('input-focused');
    },
    'blur': function() {
      $(this).css('border-color', '#ccc');
      $(this).parent().removeClass('input-focused');
    }
  });

  $('#swapButton').on('click', function() {
    const $fromSelect = $('#currencyFrom');
    const $toSelect = $('#currencyTo');

    const tempValue = $fromSelect.val();
    $fromSelect.val($toSelect.val());
    $toSelect.val(tempValue);

    $(this).css('transition', 'transform 0.3s');
    $(this).css('transform', 'rotate(180deg)');
    setTimeout(() => {
      $(this).css('transition', 'none');
      $(this).css('transform', 'rotate(0deg)');
    }, 300);
  });

  $('#convertButton').on('click', function(e) {
    e.preventDefault();

    const $btn = $(this);
    const $resultDiv = $('#result');
    const $errorDiv = $('#error-message');
    const $overlay = $('#loadingOverlay');
    
    const amount = $('#amount').val();
    const currencyFrom = $('#currencyFrom').val();
    const currencyTo = $('#currencyTo').val();

    $btn.prop('disabled', true).text('Calculando...');
    $resultDiv.slideUp(200);
    $errorDiv.fadeOut(200);

    if (!amount || isNaN(amount) || amount <= 0) {
      $errorDiv.text('Ingresa un monto válido.').fadeIn(300);
      $btn.prop('disabled', false).html('Convertir <i class="fas fa-calculator"></i>');
      return;
    }

    const API_URL = `https://v6.exchangerate-api.com/v6/${API_KEY}/latest/${currencyFrom}`;

    $.ajax({
      url: API_URL,
      type: 'GET',
      dataType: 'json',
      beforeSend: function() {
        $('.icon').addClass('fa-spin');
        $overlay.show().fadeTo(300, 1);
      },
      success: function(data) {
        if (data.result === 'success') {
          const rate = data.conversion_rates[currencyTo];
          const convertedAmount = (amount * rate).toFixed(2);
          
          const resultadoHTML = `<strong>${amount} ${currencyFrom}</strong> = <span style="font-size: 1.25em;">${convertedAmount} ${currencyTo}</span>`;
          
          $resultDiv.empty().html(resultadoHTML).slideDown(400);

          agregarAlHistorial(amount, currencyFrom, convertedAmount, currencyTo);
        } else {
          $errorDiv.text('Error en la API.').show();
        }
      },
      error: function() {
        $errorDiv.text('Error de conexión.').fadeIn();
      },
      complete: function() {
        $overlay.fadeTo(300, 0, function() {
          $(this).hide();
        });
        $btn.prop('disabled', false).html('Convertir <i class="fas fa-calculator"></i>');
        $('.icon').removeClass('fa-spin');
      }
    });
  });

  function agregarAlHistorial(amount, from, converted, to) {
    const timeHTML = `<span>[${new Date().toLocaleTimeString('es-ES', {hour: '2-digit', minute:'2-digit'})}]</span>`;
    const conversionHTML = `<span style="flex-grow: 1; text-align: center;">${amount} ${from} <i class="fas fa-arrow-right" style="font-size: 0.8em; margin: 0 5px;"></i> ${converted} ${to}</span>`;
    const removeIconHTML = `<i class="fas fa-times remove-icon" title="Eliminar"></i>`;
    
    const $newItem = $(`
      <div class="history-item">
        ${timeHTML} ${conversionHTML} ${removeIconHTML}
      </div>
    `);

    const $historyList = $('#historyList');
    const $clearBtn = $('#clearHistoryButton');

    $historyList.prepend($newItem);

    $newItem.animate({ marginLeft: '20px' }, 0).fadeTo(400, 1).animate({ marginLeft: '0px' }, 200);

    if ($historyList.children().length > HISTORY_LIMIT) {
      $historyList.children().last().fadeOut(300, function() {
        $(this).remove();
      });
    }

    if ($historyList.children().length > 0) {
      $clearBtn.fadeIn();
    }
  }

  $('#historyList').on('click', '.remove-icon', function() {
    const $item = $(this).closest('.history-item');
    
    $item.fadeOut(300, function() {
      $(this).remove();
      if ($('#historyList').children().length === 0) {
        $('#clearHistoryButton').fadeOut();
      }
    });
  });

  $('#clearHistoryButton').on('click', function() {
    $('#historyList').fadeOut(200, function() {
      $(this).empty().show(); 
    });
    $(this).fadeOut();
  });

  const apiKeyInfo = "La API Key gratuita tiene límite de peticiones diarias.";
  const $tooltip = $('<div class="tooltip"></div>').text(apiKeyInfo);

  $('#apiKeyInfoIcon').hover(
    function() {
      $tooltip.prependTo('body');
      
      const iconOffset = $(this).offset();
      const iconWidth = $(this).width();
      
      $tooltip.css({
        top: iconOffset.top - $tooltip.height() - 15,
        left: iconOffset.left + (iconWidth / 2) - ($tooltip.width() / 2)
      }).animate({ opacity: 1, top: iconOffset.top - $tooltip.height() - 5 }, 200);
    },
    function() {
      $tooltip.animate({ opacity: 0, top: '-=10px' }, 100, function() {
        $(this).remove(); 
      });
    }
  );
});