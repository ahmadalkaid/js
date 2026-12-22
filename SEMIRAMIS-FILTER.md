# Men's Thobe Semiramis photo filter — verified metadata fix

The supplied live Salla product samples contain `استعمال القماش: سميراميس درجة أولى`, mapped to `fabric_use`, not `fabric_design` or `fabric_type`.

- Enabled `fabric_use` for category 919750293 only (ثوب رجال), while keeping its global visibility setting unchanged.
- Added a scoped tile matching `سميراميس درجة أولى`, displayed as `سميراميس` / `Semiramis`. Reuses the original Semiramis image.
- Added the exact value and its English translation to the dashboard catalogue and labels.
- Placed it after Versace in the category's visual order.
- Removed the two speculative category-specific Semiramis rules from the previous release. Retained the original shared Semiramis fabric-type rule and all Versace settings.
- 17 automated tests pass, including a nested metadata fixture reflecting the supplied Salla payload, Arabic and English, and category scope.
- Live deployment and browser UI verification remain pending.
