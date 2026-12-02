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

  function copyComputedStyles(source, target, savedStyles) {
    var computedStyle = window.getComputedStyle(source);
    target.style.cssText = "";
    for (var styleIndex = 0; styleIndex < computedStyle.length; styleIndex++) {
      var property = computedStyle.item(styleIndex);
      if (property !== "display") {
        target.style.setProperty(property, computedStyle.getPropertyValue(property));
      }
    }
    savedStyles.push({ element: target, cssText: target.style.cssText });

    for (var childIndex = 0; childIndex < source.children.length && childIndex < target.children.length; childIndex++) {
      copyComputedStyles(source.children[childIndex], target.children[childIndex], savedStyles);
    }
  }

  for (var fallbackGroupIndex = 0; fallbackGroupIndex < itemGroups.length; fallbackGroupIndex++) {
    var fallbackGroup = itemGroups[fallbackGroupIndex];
    var sourceIds = fallbackGroup.originals[fallbackGroup.originals.length - 1];
    var sourceElements = [];
    for (var sourceIndex = 0; sourceIndex < sourceIds.length; sourceIndex++) {
      sourceElements.push(document.getElementById(sourceIds[sourceIndex]));
    }
    if (sourceElements.indexOf(null) !== -1) continue;

    for (var fallbackAdditionIndex = 0; fallbackAdditionIndex < fallbackGroup.additions.length; fallbackAdditionIndex++) {
      var additionIds = fallbackGroup.additions[fallbackAdditionIndex];
      var targetElements = [];
      for (var targetIndex = 0; targetIndex < additionIds.length; targetIndex++) {
        targetElements.push(document.getElementById(additionIds[targetIndex]));
      }
      if (targetElements.indexOf(null) !== -1) continue;

      var savedStyles = [];
      for (var elementIndex = 0; elementIndex < sourceElements.length; elementIndex++) {
        copyComputedStyles(sourceElements[elementIndex], targetElements[elementIndex], savedStyles);
      }

      (function (originalIds, newIds, elements, styles) {
        var link = elements[1];
        function showMatchingState() {
          for (var index = 0; index < styles.length; index++) styles[index].element.style.cssText = "";
          for (var idIndex = 0; idIndex < elements.length; idIndex++) elements[idIndex].id = originalIds[idIndex];
        }
        function restoreDefaultState() {
          if (document.activeElement === link || link.matches(":hover")) return;
          for (var idIndex = 0; idIndex < elements.length; idIndex++) elements[idIndex].id = newIds[idIndex];
          for (var index = 0; index < styles.length; index++) styles[index].element.style.cssText = styles[index].cssText;
        }
        link.addEventListener("mouseenter", showMatchingState);
        link.addEventListener("mouseleave", restoreDefaultState);
        link.addEventListener("focus", showMatchingState);
        link.addEventListener("blur", restoreDefaultState);
      })(sourceIds, additionIds, targetElements, savedStyles);
    }
  }
})();