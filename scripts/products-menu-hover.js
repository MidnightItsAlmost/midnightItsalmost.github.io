(function () {
  var itemGroups = [
    {
      originals: [
        ["u418409", "u418412", "u418414-4"],
        ["u418402", "u418403", "u418405-4"],
        ["u418416", "u418419", "u418420-4"]
      ],
      additions: [
        ["u418422", "u418423", "u418424-4"],
        ["u418425", "u418426", "u418427-4"]
      ]
    },
    {
      originals: [
        ["u418393", "u418394", "u418397-4"],
        ["u418379", "u418382", "u418383-4"],
        ["u418386", "u418389", "u418390-4"]
      ],
      additions: [
        ["u418428", "u418429", "u418430-4"],
        ["u418431", "u418432", "u418433-4"]
      ]
    },
    {
      originals: [
        ["u418356", "u418359", "u418360-4"],
        ["u418363", "u418366", "u418369-4"],
        ["u418370", "u418371", "u418374-4"]
      ],
      additions: [
        ["u418434", "u418435", "u418436-4"],
        ["u418437", "u418438", "u418439-4"]
      ]
    }
  ];

  function hasId(selector, id) {
    return new RegExp("#" + id + "(?![\\w-])").test(selector);
  }

  function getAliases(selector) {
    var aliases = [];
    for (var groupIndex = 0; groupIndex < itemGroups.length; groupIndex++) {
      var group = itemGroups[groupIndex];
      for (var originalIndex = 0; originalIndex < group.originals.length; originalIndex++) {
        var original = group.originals[originalIndex];
        var matches = false;
        for (var idIndex = 0; idIndex < original.length; idIndex++) {
          if (hasId(selector, original[idIndex])) matches = true;
        }
        if (!matches) continue;

        for (var additionIndex = 0; additionIndex < group.additions.length; additionIndex++) {
          var alias = selector;
          var addition = group.additions[additionIndex];
          for (var replacementIndex = 0; replacementIndex < original.length; replacementIndex++) {
            alias = alias.replace(
              new RegExp("#" + original[replacementIndex] + "(?![\\w-])", "g"),
              "#" + addition[replacementIndex]
            );
          }
          if (alias !== selector && aliases.indexOf(alias) === -1) aliases.push(alias);
        }
      }
    }
    return aliases;
  }

  function addMenuItemRules(rules, wrappers, generatedRules) {
    rules = rules || [];
    for (var i = 0; i < rules.length; i++) {
      var rule = rules[i];
      var children = rule.cssRules || rule.rules;
      if (children) {
        var openingBrace = rule.cssText.indexOf("{");
        if (openingBrace !== -1) {
          var nestedWrappers = wrappers.concat(rule.cssText.substring(0, openingBrace + 1));
          addMenuItemRules(children, nestedWrappers, generatedRules);
        }
        continue;
      }

      if (!rule.selectorText || !rule.style) continue;

      var aliases = getAliases(rule.selectorText);
      if (aliases.length) {
        generatedRules.push(
          wrappers.join("") + aliases.join(", ") + "{" + rule.style.cssText + "}" +
          new Array(wrappers.length + 1).join("}")
        );
      }
    }
  }

  var generatedRules = [];
  for (var sheetIndex = 0; sheetIndex < document.styleSheets.length; sheetIndex++) {
    var styleSheet = document.styleSheets[sheetIndex];
    try {
      addMenuItemRules(styleSheet.cssRules || styleSheet.rules, [], generatedRules);
    } catch (error) {}
  }

  if (generatedRules.length) {
    var styleElement = document.createElement("style");
    styleElement.type = "text/css";
    if (styleElement.styleSheet) styleElement.styleSheet.cssText = generatedRules.join("");
    else styleElement.appendChild(document.createTextNode(generatedRules.join("")));
    document.getElementsByTagName("head")[0].appendChild(styleElement);
  }

  var visualProperties = [
    "background-color", "background-image", "background-position", "background-repeat", "background-size",
    "border-top-color", "border-top-style", "border-top-width",
    "border-right-color", "border-right-style", "border-right-width",
    "border-bottom-color", "border-bottom-style", "border-bottom-width",
    "border-left-color", "border-left-style", "border-left-width",
    "border-top-left-radius", "border-top-right-radius", "border-bottom-right-radius", "border-bottom-left-radius",
    "box-shadow", "color", "cursor", "font-family", "font-size", "font-style", "font-weight",
    "letter-spacing", "line-height", "opacity", "outline-color", "outline-offset", "outline-style",
    "outline-width", "text-align", "text-decoration-color", "text-decoration-line", "text-decoration-style",
    "text-shadow", "text-transform", "-webkit-text-fill-color"
  ];
  var fallbackStates = [];

  function copyVisualStyles(source, target) {
    var computedStyle = window.getComputedStyle(source);
    for (var propertyIndex = 0; propertyIndex < visualProperties.length; propertyIndex++) {
      var property = visualProperties[propertyIndex];
      var value = computedStyle.getPropertyValue(property);
      if (value) target.style.setProperty(property, value);
    }

    for (var childIndex = 0; childIndex < source.children.length && childIndex < target.children.length; childIndex++) {
      copyVisualStyles(source.children[childIndex], target.children[childIndex]);
    }
  }

  function isHovered(element) {
    var matches = element.matches || element.msMatchesSelector;
    if (!matches) return false;
    try {
      return matches.call(element, ":hover");
    } catch (error) {
      return false;
    }
  }

  function showMatchingState(state) {
    if (!state.elements || state.isMatching) return;
    for (var index = 0; index < state.elements.length; index++) {
      state.elements[index].style.cssText = state.baseStyles[index];
      state.elements[index].id = state.originalIds[index];
    }
    state.isMatching = true;
  }

  function restoreDefaultState(state, force) {
    if (!state.elements || !state.isMatching) return;
    if (!force && (document.activeElement === state.link || isHovered(state.link))) return;
    for (var index = 0; index < state.elements.length; index++) {
      state.elements[index].id = state.newIds[index];
      state.elements[index].style.cssText = state.defaultStyles[index];
    }
    state.isMatching = false;
  }

  function getFallbackState(link) {
    if (link.productsMenuFallbackState) return link.productsMenuFallbackState;

    var state = { link: link, elements: null, isMatching: false };
    link.productsMenuFallbackState = state;
    fallbackStates.push(state);
    link.addEventListener("mouseenter", function () { showMatchingState(state); });
    link.addEventListener("mouseleave", function () { restoreDefaultState(state, false); });
    link.addEventListener("focus", function () { showMatchingState(state); });
    link.addEventListener("blur", function () { restoreDefaultState(state, false); });
    return state;
  }

  function syncFallbackStyles() {
    for (var groupIndex = 0; groupIndex < itemGroups.length; groupIndex++) {
      var group = itemGroups[groupIndex];
      var originalIds = group.originals[group.originals.length - 1];
      var sourceElements = [];
      for (var sourceIndex = 0; sourceIndex < originalIds.length; sourceIndex++) {
        sourceElements.push(document.getElementById(originalIds[sourceIndex]));
      }
      if (sourceElements.indexOf(null) !== -1) continue;

      for (var additionIndex = 0; additionIndex < group.additions.length; additionIndex++) {
        var newIds = group.additions[additionIndex];
        var targetElements = [];
        for (var targetIndex = 0; targetIndex < newIds.length; targetIndex++) {
          targetElements.push(document.getElementById(newIds[targetIndex]));
        }
        if (targetElements.indexOf(null) !== -1) continue;

        var state = getFallbackState(targetElements[1]);
        restoreDefaultState(state, true);
        state.originalIds = originalIds;
        state.newIds = newIds;
        state.elements = targetElements;
        state.baseStyles = [];
        state.defaultStyles = [];

        for (var elementIndex = 0; elementIndex < targetElements.length; elementIndex++) {
          var target = targetElements[elementIndex];
          if (typeof target.productsMenuBaseStyle === "undefined") target.productsMenuBaseStyle = target.style.cssText;
          target.style.cssText = target.productsMenuBaseStyle;
          state.baseStyles.push(target.productsMenuBaseStyle);
          copyVisualStyles(sourceElements[elementIndex], target);
          state.defaultStyles.push(target.style.cssText);
        }

        if (document.activeElement === state.link || isHovered(state.link)) showMatchingState(state);
      }
    }
  }

  var syncScheduled = false;
  function scheduleFallbackSync() {
    if (syncScheduled) return;
    syncScheduled = true;
    window.setTimeout(function () {
      syncScheduled = false;
      syncFallbackStyles();
    }, 0);
  }

  window.addEventListener("resize", function () {
    for (var stateIndex = 0; stateIndex < fallbackStates.length; stateIndex++) {
      restoreDefaultState(fallbackStates[stateIndex], true);
    }
    scheduleFallbackSync();
  }, false);
  window.addEventListener("load", scheduleFallbackSync, false);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", scheduleFallbackSync, false);
  else scheduleFallbackSync();

  if (window.MutationObserver) {
    var breakpointObserver = new MutationObserver(scheduleFallbackSync);
    breakpointObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
      subtree: true
    });
  }
})();