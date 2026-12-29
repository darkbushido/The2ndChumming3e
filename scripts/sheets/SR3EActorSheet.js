import { PackRepair } from '../data/pack-repair.mjs';
import { AdeptGeasa } from '../data/adept-geasa.mjs';
import { MagicalPower } from '../data/magical-power.mjs';
import { KarmaAward } from '../data/karma-award.mjs';
import { KarmaPool } from '../data/karma-uses.mjs';
import { Geasa } from '../data/geasa.mjs';
import { TokenSenses } from '../data/token-senses.mjs';
import { mismatchedParts } from '../data/street.mjs';
import { AstralProjection } from '../data/astral-projection.mjs';
import { SpiritDomains } from '../data/spirit-domains.mjs';
import { SR3EAstralDomains } from '../SR3EAstralDomains.js';
import { TakeAim } from '../data/take-aim.mjs';
import { ContactLevels } from '../data/contacts.mjs';
import { SR3EDroneNetwork } from '../SR3EDroneNetwork.js';
import { SR3E, getSpecializationsForSkill, skillTypeForCategory } from '../config.js';
import { SkillDescriptions } from '../data/skill-descriptions.mjs';
import { CHARGEN_SPEC_GAP, SkillRules } from '../data/skill-rules.mjs';
import { itemRating, vcrLevel, displayName } from '../data/item-rating.mjs';
import { CarriedLoad } from '../data/carried-load.mjs';
import { AmmoStock } from '../data/ammo-stock.mjs';
import { ThrownWeapons } from '../data/thrown-weapons.mjs';
import { BookPage } from '../data/book-page.mjs';
import { CyberWeapons } from '../data/cyber-weapons.mjs';
import { SR3ESpellLearning } from '../SR3ESpellLearning.js';
import { SR3EFoci } from '../SR3EFoci.js';
import { SR3EKarmaAward } from '../SR3EKarmaAward.js';
import { Foci } from '../data/foci.mjs';
import { SR3EConjuring } from '../SR3EConjuring.js';
import { GmOnlyFields } from '../data/gm-only-fields.mjs';
import { Funds } from '../data/funds.mjs';
import { CombatPool } from '../data/combat-pool.mjs';
import { InitiateAstral } from '../data/initiate-astral.mjs';
import { SR3EInitiation } from '../SR3EInitiation.js';
import { groupList, recordBreach } from '../SR3EMagicGroups.js';
import { MagicGroups } from '../data/magic-group.mjs';
import { actorFrom, actorRef } from '../data/actor-ref.mjs';
import { Initiation } from '../data/initiation.mjs';
import { GuardSpirits, Serviteur } from '../data/spirit-karma.mjs';   // TODO 219 — Magic in the Shadows' Good Karma uses
import { OrthodoxMode } from '../data/orthodox-mode.mjs';
import { OrthodoxCybercombat } from '../data/orthodox-cybercombat.mjs';   // TODO 403 — the icon's monitor modifier
import { OrthodoxWorms, TYPES as WORM_TYPES } from '../data/orthodox-worms.mjs';   // TODO 441
import { OrthodoxAsist } from '../data/orthodox-asist.mjs';
import { PainResistance } from '../data/pain-resistance.mjs';
import { ItemMods } from '../data/item-mods.mjs';
import { CyberCapacity } from '../data/cyber-capacity.mjs';
import { ArmorMods } from '../data/armor-mods.mjs';
import { ArmorOutfits } from '../data/armor-outfits.mjs';
import { ModFor } from '../data/mod-for.mjs';
import { SR3EItemMods } from '../SR3EItemMods.js';
import { Gunsmithing } from '../data/gunsmithing.mjs';
import { ModRemoval } from '../data/mod-removal.mjs';
import { WeaponDamage } from '../data/weapon-damage.mjs';
import { ModMarkings } from '../data/mod-markings.mjs';
import { ConditionMonitor } from '../data/condition-monitor.mjs';
import { Movement } from '../data/movement.mjs';
import { AstralPerception } from '../data/astral-perception.mjs';
import { WuFa } from '../data/wu-fa.mjs';
import { TwoWeapon } from '../data/two-weapon.mjs';
import { SpiritAttack } from '../data/spirit-attack.mjs';
import { PageRefs } from '../data/page-refs.mjs';   // 📖 TODO 438
import { Purchasing } from '../data/purchasing.mjs';

/**
 * SR3EActorSheet — V2 Application framework (Foundry v13+).
 * Renders HTML directly from JS; no .hbs template files required.
 */
export class SR3EActorSheet extends foundry.applications.sheets.ActorSheetV2 {

  _activeTab = 'bio';

  /* ------------------------------------------------------------------ */
  /*  Static configuration                                                */
  /* ------------------------------------------------------------------ */

  /** How many 📒 Ledger rows the Bio tab shows before pointing at the Ledger tab · TODO 153. */
  static BIO_LEDGER_ROWS = 8;

  static DEFAULT_OPTIONS = {
    classes: ['sr3e', 'sheet', 'actor'],
    tag: 'form',
    // 860 (was 780, widened 2026-09-15 at the maintainer's request) — the Gear tab's rows had grown a
    // 💊 and a Substance use block, and the wider tabs were wrapping. Resizable either way.
    position: { width: 860, height: 740 },
    resizable: true,
    window: { resizable: true },
    form: {
      submitOnChange: true,
      closeOnSubmit: false,
    },
    actions: {
      switchTab:      SR3EActorSheet._onSwitchTab,
      openDeckDesigner: function () { return game.sr3e.SR3EDeckDesigner.openDeck(this.actor); },   // TODO 322
      openProgramCalc:  function () { return game.sr3e.SR3EDeckDesigner.openProgram(this.actor); }, // TODO 323
      rollAttr:       SR3EActorSheet._onRollAttr,
      rollSkill:      SR3EActorSheet._onRollSkill,
      rollWeapon:     SR3EActorSheet._onRollWeapon,
      rollMelee:      SR3EActorSheet._onRollMelee,
      rollUnarmed:    SR3EActorSheet._onRollUnarmed,
      armImplant:     SR3EActorSheet._onArmImplant,
      attributeBoost: SR3EActorSheet._onAttributeBoost,
      toggleAugmentation: SR3EActorSheet._onToggleAugmentation,
      takeDrug:       SR3EActorSheet._onTakeDrug,
      toggleReady:    SR3EActorSheet._onToggleReady,
      takeAim:        SR3EActorSheet._onTakeAim,
      drugRecord:     SR3EActorSheet._onDrugRecord,
      rollInitiative: SR3EActorSheet._onRollInitiative,
      itemCreate:     SR3EActorSheet._onItemCreate,
      browseSkills:   SR3EActorSheet._onBrowseSkills,
      itemEdit:       SR3EActorSheet._onItemEdit,
      itemDelete:     SR3EActorSheet._onItemDelete,
      woundBox:       SR3EActorSheet._onWoundBox,
      essenceRecalc:  SR3EActorSheet._onEssenceRecalc,
      applyStress:      SR3EActorSheet._onApplyStress,        // TODO 109
      woundEffects:     SR3EActorSheet._onWoundEffects,        // TODO 129
      buyGear:          SR3EActorSheet._onBuyGear,             // TODO 82
      correctKarmaPool: SR3EActorSheet._onCorrectKarmaPool,    // TODO 217
      street:           SR3EActorSheet._onStreet,              // TODO 374
      cyberRemove:      SR3EActorSheet._onCyberRemove,         // TODO 374 — M&M p.147
      permitRemove:     SR3EActorSheet._onPermitRemove,        // TODO 374
      buildModded:      SR3EActorSheet._onBuildModded,         // TODO 283
      deleteLedgerEntry: SR3EActorSheet._onDeleteLedgerEntry,  // TODO 153
      toggleTlex:       SR3EActorSheet._onToggleTlex,         // TODO 110
      toggleCybermancy: SR3EActorSheet._onToggleCybermancy,   // TODO 111
      toggleCds:        SR3EActorSheet._onToggleCds,          // TODO 111
      cdsCheck:         SR3EActorSheet._onCdsCheck,           // TODO 111
      openHealing:    SR3EActorSheet._onOpenHealing,
      openPerception: SR3EActorSheet._onOpenPerception,
      openSurprise:   SR3EActorSheet._onOpenSurprise,   // TODO 434
      equipArmor:     SR3EActorSheet._onEquipArmor,
      wearGear:       SR3EActorSheet._onWearGear,
      equipMelee:     SR3EActorSheet._onEquipMelee,
        applyDamage:    SR3EActorSheet._onApplyDamage,
        healDamage:     SR3EActorSheet._onHealDamage,
        rollSpell:      SR3EActorSheet._onRollSpell,
        castSeveral:    SR3EActorSheet._onCastSeveral,
        ritualSorcery:  SR3EActorSheet._onRitualSorcery,
        spellDefense:   SR3EActorSheet._onSpellDefense,
        dispelSpell:    SR3EActorSheet._onDispelSpell,
        sustainAdd:     SR3EActorSheet._onSustainAdd,
        sustainDrop:    SR3EActorSheet._onSustainDrop,
        sustainFocus:   SR3EActorSheet._onSustainFocus,
        sustainCheck:   SR3EActorSheet._onSustainCheck,
        sustainQuicken: SR3EActorSheet._onSustainQuicken,
        quickenBarrier: SR3EActorSheet._onQuickenBarrier,   // TODO 394 — MitS p.83
        banishSpirit:   SR3EActorSheet._onBanishSpirit,
        controlSpirit:  SR3EActorSheet._onControlSpirit,
        summonSpirit:   SR3EActorSheet._onSummonSpirit,
        resetAllPools:     SR3EActorSheet._onResetAllPools,
        refreshKarmaPool:  SR3EActorSheet._onRefreshKarmaPool,
        regainMagic:       SR3EActorSheet._onRegainMagic,
        commitKarmaPool:   SR3EActorSheet._onCommitKarmaPool,
        completeKarmaCommitment: SR3EActorSheet._onCompleteKarmaCommitment,
        undoKarmaSpend:    SR3EActorSheet._onUndoKarmaSpend,
        rollAstralCombat:  SR3EActorSheet._onRollAstralCombat,
        focusAdd:          SR3EActorSheet._onFocusAdd,
        spiritServices:    SR3EActorSheet._onSpiritServices,
        spiritCall:        SR3EActorSheet._onSpiritCall,
        spiritStandBy:     SR3EActorSheet._onSpiritStandBy,
        spiritUncontrolled: SR3EActorSheet._onSpiritUncontrolled,
        spiritRadius:      SR3EActorSheet._onSpiritRadius,
        spiritBound:       SR3EActorSheet._onSpiritBound,
        spiritRemoteDone:  SR3EActorSheet._onSpiritRemoteDone,
        placeAdd:          SR3EActorSheet._onPlaceAdd,
        placeDraw:         SR3EActorSheet._onPlaceDraw,         // TODO 311
        placesOnScene:     SR3EActorSheet._onPlacesOnScene,
        focusBond:         SR3EActorSheet._onFocusBond,
        focusActive:       SR3EActorSheet._onFocusActive,
        focusAddiction:    SR3EActorSheet._onFocusAddiction,
        focusAttack:       SR3EActorSheet._onFocusAttack,
        anchorLink:        SR3EActorSheet._onAnchorLink,        // TODO 392 — MitS pp.70-72
        anchorTrigger:     SR3EActorSheet._onAnchorTrigger,
        anchorOff:         SR3EActorSheet._onAnchorOff,
        anchorDefeated:    SR3EActorSheet._onAnchorDefeated,
        toggleFocus:       SR3EActorSheet._onToggleFocus,
        toggleFocusActive: SR3EActorSheet._onToggleFocusActive,
        rollAssensing:     SR3EActorSheet._onRollAssensing,
        castWard:          SR3EActorSheet._onCastWard,
        rollContested:     SR3EActorSheet._onRollContested,
        rollSuccessTest:   SR3EActorSheet._onRollSuccessTest,
        rollOpenTest:      SR3EActorSheet._onRollOpenTest,
        concealment:       SR3EActorSheet._onConcealment,
        scanThreats:       SR3EActorSheet._onScanThreats,
        unlinkVehicle:     SR3EActorSheet._onUnlinkVehicle,
        rollResistDamage:  SR3EActorSheet._onRollResistDamage,
        clearVCR:          SR3EActorSheet._onClearVCR,
        equipCyberdeck:    SR3EActorSheet._onEquipCyberdeck,
        ivisTest:          SR3EActorSheet._onIvisTest,
        ivisSpend:         SR3EActorSheet._onIvisSpend,
        ivisClear:         SR3EActorSheet._onIvisClear,
        setMatrixMode:     SR3EActorSheet._onSetMatrixMode,
        dataSearch:        SR3EActorSheet._onDataSearch,
        setAstralMode:     SR3EActorSheet._onSetAstralMode,
        astralHour:        SR3EActorSheet._onAstralHour,
        ejectSlot:         SR3EActorSheet._onEjectSlot,
        toggleBurnSlot:    SR3EActorSheet._onToggleBurnSlot,
        rollSlotProgram:   SR3EActorSheet._onRollSlotProgram,
        createLinkVehicle: SR3EActorSheet._onCreateLinkVehicle,
        linkArchetype:     SR3EActorSheet._onLinkArchetype,
        openArchetype:     SR3EActorSheet._onOpenArchetype,
        meetContact:       SR3EActorSheet._onMeetContact,
        openContactNpc:    SR3EActorSheet._onOpenContactNpc,
        toggleVehicleMode: SR3EActorSheet._onToggleVehicleMode,
        droneNet:          SR3EDroneNetwork.onAction,   // TODO 231 — the remote-control network panel
        openVehicle:       SR3EActorSheet._onOpenVehicle,
        openHost:          SR3EActorSheet._onOpenHost,
        toggleStored:      SR3EActorSheet._onToggleStored,
        toggleTemplate:    SR3EActorSheet._onToggleTemplate,
        deployTemplate:    SR3EActorSheet._onDeployTemplate,
        markAsLive:        SR3EActorSheet._onMarkAsLive,
        setOrthoAlertLevel:        SR3EActorSheet._onSetOrthoAlertLevel,
        setOrthoHost:              SR3EActorSheet._onSetOrthoHost,
        clearOrthoHost:            SR3EActorSheet._onClearOrthoHost,
        rollOrthodoxSystemTest:    SR3EActorSheet._onRollOrthodoxSystemTest,
        rollOrthodoxCybercombat:   SR3EActorSheet._onRollOrthodoxCybercombat,
        rollOrthodoxManeuver:      SR3EActorSheet._onRollOrthodoxManeuver,
        openOrthoWorms:            function () { return game.sr3e.SR3EOrthoWorms.open(this.actor); },   // TODO 441 — Matrix pp.92-94
        reloadProgram:             SR3EActorSheet._onReloadProgram,
        toggleOrthoMatrixCM:       SR3EActorSheet._onToggleOrthoMatrixCM,
        addOrthodoxCyberdeck:      SR3EActorSheet._onAddOrthodoxCyberdeck,
        addOrthodoxProgram:        SR3EActorSheet._onAddOrthodoxProgram,

        toggleFullDefense:  SR3EActorSheet._onToggleFullDefense,
        changePosition:     SR3EActorSheet._onChangePosition,
        sprintRun:          SR3EActorSheet._onSprintRun,
        interceptPasser:    SR3EActorSheet._onInterceptPasser,
        resetRecoil:        SR3EActorSheet._onResetRecoil,
        reloadWeapon:       SR3EActorSheet._onReloadWeapon,
        unloadWeapon:       SR3EActorSheet._onUnloadWeapon,
        rollCybercombat:    SR3EActorSheet._onRollCybercombat,
        rollHackingAction:  SR3EActorSheet._onRollHackingAction,
        rollDumpshock:      SR3EActorSheet._onRollDumpshock,
        toggleAsist:        SR3EActorSheet._onToggleAsist,
        rollProgram:        SR3EActorSheet._onRollProgram,
        refreshHackingPool:      SR3EActorSheet._onRefreshHackingPool,
        awardKarma:              SR3EActorSheet._onAwardKarma,
        handOfGod:               SR3EActorSheet._onHandOfGod,
        adjustFunds:             SR3EActorSheet._onAdjustFunds,   // TODO 192
        spendKarmaCalculator:    SR3EActorSheet._onSpendKarmaCalculator,
        useNodePrompt:           SR3EActorSheet._onUseNodePrompt,
        removeMatrixMark:        SR3EActorSheet._onRemoveMatrixMark,
        addMatrixMark:           SR3EActorSheet._onAddMatrixMark,
        recordSheet:             SR3EActorSheet._onRecordSheet,    // TODO 302 / 355
        exportNullsheen:         SR3EActorSheet._onExportNullsheen, // TODO 303
    }
  };

  /** 🖨 Print sheet in the window header · TODO 302 / 355. Owners only (players their PCs, the GM everything). */
  _getHeaderControls() {
    const controls = super._getHeaderControls();
    if (this.actor.isOwner && ['character', 'npc'].includes(this.actor.type)) {
      controls.push({ icon: 'fa-solid fa-print', label: 'Print sheet', action: 'recordSheet' });
      controls.push({ icon: 'fa-solid fa-file-export', label: 'Export Nullsheen JSON', action: 'exportNullsheen' });
    }
    return controls;
  }

  /**
   * The Character Record Sheet as a filled, still-editable PDF · TODO 355 (reworks TODO 302). Layout and the
   * field mapping live in scripts/data/record-sheet.mjs; the PDF in scripts/data/record-sheet-pdf.mjs with the
   * vendored pdf-lib, loaded only when asked for. Opens in a new tab (the browser's viewer prints it); a
   * blocked popup downloads it. Linked vehicles show only when this user can see them.
   */
  static async _onRecordSheet() {
    const actor = this.actor;
    if (!actor.isOwner) return;
    const vehicles = game.actors.filter(a => a.type === 'vehicle' && a.system?.driverActorId === actor.id
      && a.testUserPermission(game.user, 'OBSERVER'));
    const root = `systems/${game.system.id}/scripts`;
    const [PDFLib, { RecordSheet }, { build }] = await Promise.all([
      import(`/${root}/lib/pdf-lib/pdf-lib.min.mjs`),
      import('../data/record-sheet.mjs'),
      import('../data/record-sheet-pdf.mjs'),
    ]);
    const values = RecordSheet.fields(actor, vehicles, { ranges: game.sr3e.SR3E?.weaponRanges ?? {} });
    const bytes = await build(PDFLib, values, { footer: `Printed from Foundry VTT (SR3E) — ${new Date().toLocaleDateString()}` });
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const win = window.open(url, '_blank');
    if (!win) {
      const a = document.createElement('a');
      a.href = url;
      a.download = `${actor.name.replace(/[^\w-]+/g, '_')}-record-sheet.pdf`;
      a.click();
      ui.notifications.info('The print window was blocked, so the sheet was downloaded instead.');
    }
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }

  /**
   * Export this character as Nullsheen JSON · TODO 303. The inverse of the import macro; the mapping is
   * scripts/data/nullsheen-export.mjs. Downloads `<name>.json`. What has no Nullsheen home (wounds, the Karma
   * ledger, vehicles as actors, items of other types) is left out, and the unmatched items are named in a warning.
   */
  static async _onExportNullsheen() {
    const actor = this.actor;
    if (!actor.isOwner) return;
    const { NullsheenExport } = await import('../data/nullsheen-export.mjs');
    const vehicles = (game.sr3e.NullsheenVehicles?.linked(game.actors, actor, game.sr3e.isLiveActor) ?? [])
      .filter(v => v.testUserPermission(game.user, 'OBSERVER'));
    const { json, skipped } = NullsheenExport.build(actor, { table: game.sr3e.SR3E?.racialModifiers, vehicles });
    const blob = new Blob([JSON.stringify(json, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = NullsheenExport.fileName(actor.name);
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    ui.notifications.info(`Exported ${actor.name} as Nullsheen JSON (${a.download}).`);
    if (skipped.length) ui.notifications.warn(`Not exported — Nullsheen has no place for: ${skipped.map(s => `${s.name} (${s.type})`).join(', ')}.`);
  }

  /* ------------------------------------------------------------------ */
  /*  Title                                                               */
  /* ------------------------------------------------------------------ */

  get title() { return `${this.actor.name} — ${this.actor.type}`; }

  /* ------------------------------------------------------------------ */
  /*  Rendering — V2 uses _renderHTML instead of _renderInner            */
  /* ------------------------------------------------------------------ */

  async _renderHTML(_context, _options) {
    const actor = this.actor;
    const sys   = actor.system;
    const html  = this._buildSheet(actor, sys);
    const div   = document.createElement('div');
    // Must be a flex column filling the window-content form so the height
    // chain reaches sheet-body and overflow-y:auto triggers correctly.
    div.style.cssText = 'flex:1;min-height:0;display:flex;flex-direction:column;';
    div.innerHTML = html;
    return div;
  }

  _replaceHTML(result, content, _options) {
    content.replaceChildren(result);
    this._activateListeners(content);
  }

  // Called by Foundry after every render (initial open AND re-renders).
  // This is the correct place for Foundry hook registration — _replaceHTML
  // is skipped on the very first render (_insertElement is used instead).
  _onRender(context, options) {
    PageRefs.apply(this.element, 'character');
    super._onRender?.(context, options);
    this._registerPersistentHooks();
    this._enrichBioFields();
    this._syncDuplicateInputs();
    this._wireOrthodoxProgramRatings();
    SR3EDroneNetwork.wire(this, this.element);   // TODO 231
    SR3ESpellLearning.wire(this, this.element);   // TODO 382
    game.sr3e.SR3EUpkeep?.wire?.(this.element, this.document);   // 💴 TODO 190
    game.sr3e.SR3EContactRules?.wire?.(this.element, this.document);   // 👤 TODO 431
    game.sr3e.SR3EEdgesFlaws?.wire?.(this.element, this.document);   // ⚖ TODO 432
    if (this.element) SR3EInitiation.wire(this, this.element);   // TODO 228
  }

  _wireOrthodoxProgramRatings() {
    const root = this.element;
    if (!root) return;
    root.querySelectorAll('.odm-prog-rating').forEach(inp => {
      inp.addEventListener('change', async () => {
        const id  = inp.dataset.itemId;
        const val = parseInt(inp.value) || 0;
        if (!id) return;
        await this.actor.updateEmbeddedDocuments('Item', [{ _id: id, 'system.rating': val }]);
      });
    });
  }

  /**
   * Recoil Compensation is shown on two tabs (Attributes & Cyber). Only ONE copy carries the
   * `name="system.recoilCompensation"` — duplicate names make Foundry's FormDataExtended return
   * an array (`["0","0"]`), which fails NumberField validation ("must be a number"). The other
   * copy is a nameless `.recoil-comp` mirror. We sync all `.recoil-comp` inputs on `input`
   * (fires before the `change` that submits), so the single named input is fresh when the form
   * serialises regardless of which copy was edited.
   */
  _syncDuplicateInputs() {
    const root = this.element;
    if (!root) return;
    const inputs = root.querySelectorAll('.recoil-comp');
    if (inputs.length < 2) return;
    inputs.forEach(inp => {
      inp.addEventListener('input', () => {
        inputs.forEach(other => { if (other !== inp) other.value = inp.value; });
      });
    });
  }

  /** Fill the read-only enriched displays for bio/notes and wire the Edit toggles. */
  async _enrichBioFields() {
    const root = this.element;
    if (!root) return;
    const TE = foundry.applications?.ux?.TextEditor?.implementation ?? globalThis.TextEditor;
    for (const wrap of root.querySelectorAll('.bio-rich')) {
      const ta   = wrap.querySelector('textarea');
      const disp = wrap.querySelector('.bio-display');
      const btn  = wrap.querySelector('.bio-edit-toggle');
      if (!ta || !disp) continue;
      const raw = ta.value ?? '';
      disp.innerHTML = raw.trim()
        ? await TE.enrichHTML(raw, { secrets: this.actor.isOwner, rollData: this.actor.getRollData?.() ?? {}, relativeTo: this.actor })
        : `<span style="color:var(--sr-dim)">${wrap.dataset.empty ?? ''}</span>`;
      btn?.addEventListener('click', () => {
        disp.style.display = 'none';
        ta.style.display   = '';
        btn.style.display  = 'none';
        ta.focus();
      });
    }
  }

  _registerPersistentHooks() {
    // Host hook — refresh when the linked host actor updates
    if (this._hostUpdateHookId) Hooks.off('updateActor', this._hostUpdateHookId);
    this._hostUpdateHookId = null;
    const trackedHostId = this.actor.system?.activeHostId ?? '';
    if (trackedHostId) {
      this._hostUpdateHookId = Hooks.on('updateActor', (updated) => {
        if (updated.id === trackedHostId) this.render();
      });
    }

    // Vehicle hooks — refresh vehicles tab when any vehicle is updated/deleted
    if (this._vehicleUpdateHookId) Hooks.off('updateActor', this._vehicleUpdateHookId);
    if (this._vehicleDeleteHookId) Hooks.off('deleteActor', this._vehicleDeleteHookId);
    this._vehicleUpdateHookId = Hooks.on('updateActor', (updated) => {
      if (updated.type === 'vehicle') this.render();
    });
    this._vehicleDeleteHookId = Hooks.on('deleteActor', (deleted) => {
      if (deleted.type === 'vehicle') this.render();
    });

    // Spirit hooks — the Magic tab's rows read the summoned spirits' own flags (services left, present, on a Remote Service)
    this._dropSpiritHooks();
    const redraw = spirit => {
      const shown = [...(this.element?.querySelectorAll('.item-row[data-spirit-id]') ?? [])].map(r => r.dataset.spiritId);
      if (game.sr3e.SR3EConjuring.redraws(this.actor, spirit, shown)) this.render();
    };
    this._spiritHooks = ['createActor', 'updateActor', 'deleteActor'].map(hook => [hook, Hooks.on(hook, redraw)]);
  }

  _dropSpiritHooks() {
    for (const [hook, id] of this._spiritHooks ?? []) Hooks.off(hook, id);
    this._spiritHooks = null;
  }

  _onClose(options) {
    super._onClose?.(options);
    this._dropSpiritHooks();
    if (this._vehicleUpdateHookId) { Hooks.off('updateActor', this._vehicleUpdateHookId); this._vehicleUpdateHookId = null; }
    if (this._vehicleDeleteHookId) { Hooks.off('deleteActor', this._vehicleDeleteHookId); this._vehicleDeleteHookId = null; }
    if (this._hostUpdateHookId)    { Hooks.off('updateActor', this._hostUpdateHookId);    this._hostUpdateHookId    = null; }
  }

  /* ------------------------------------------------------------------ */
  /*  Listener attachment (DOM only — hooks are in _registerPersistentHooks) */
  /* ------------------------------------------------------------------ */

  _activateListeners(html) {
    html.querySelectorAll('[data-action="switchTab"]').forEach(el =>
      el.addEventListener('click', ev => {
        this._activeTab = ev.currentTarget.dataset.tab;
        this.render();
      })
    );

    if (!this.isEditable) return;

    html.querySelectorAll('input, select, textarea').forEach(el =>
      el.addEventListener('change', ev => { this._fieldSave = this._onFieldChange(ev); })
    );

    // Matrix tab: make program rows draggable
    html.querySelectorAll('[data-matrix-program-id]').forEach(el => {
      el.setAttribute('draggable', 'true');
      el.addEventListener('dragstart', ev => {
        ev.dataTransfer.setData('text/plain', JSON.stringify({
          type: 'sr3e-program',
          itemId: el.dataset.matrixProgramId,
        }));
        ev.dataTransfer.effectAllowed = 'copy';
      });
    });

    // Weapons tab: make weapon rows draggable to the hotbar (creates a fire macro).
    html.querySelectorAll('.weapon-section .item-row[data-item-id]').forEach(row => {
      const item = this.actor.items.get(row.dataset.itemId);
      if (!item || !['firearm', 'melee', 'projectile', 'thrown'].includes(item.type)) return;
      row.setAttribute('draggable', 'true');
      row.addEventListener('dragstart', ev => {
        ev.stopPropagation();
        ev.dataTransfer.setData('text/plain', JSON.stringify({ type: 'Item', uuid: item.uuid }));
        ev.dataTransfer.effectAllowed = 'copy';
      });
    });

    // Matrix tab: slot rows as drop targets
    html.querySelectorAll('[data-slot-row]').forEach(slotRow => {
      slotRow.addEventListener('dragover', ev => {
        if (slotRow.dataset.slotBurned === 'true') return;
        ev.preventDefault();
        slotRow.style.outline = '2px dashed var(--sr-accent)';
      });
      slotRow.addEventListener('dragleave', () => {
        slotRow.style.outline = '';
      });
      slotRow.addEventListener('drop', async ev => {
        ev.preventDefault();
        slotRow.style.outline = '';
        if (slotRow.dataset.slotBurned === 'true') return;
        let data;
        try { data = JSON.parse(ev.dataTransfer.getData('text/plain')); } catch { return; }
        if (data.type !== 'sr3e-program') return;
        const program = this.actor.items.get(data.itemId);
        if (!program) return;
        const deckId  = slotRow.dataset.deckId;
        const slotNum = parseInt(slotRow.dataset.slot);
        const deck    = this.actor.items.get(deckId);
        if (!deck) return;
        const slots = foundry.utils.deepClone(deck.system.utilitySlotsArray ?? []);
        const existing = slots.find(s => s.slot === slotNum);
        const utility = {
          name:          program.name,
          type:          program.system.type          ?? '',
          category:      program.system.category      ?? '',
          rating:        program.system.rating        ?? 0,
          currentRating: program.system.rating        ?? 0,
          multiplier:    program.system.multiplier    ?? 0,
          sizeMp:        program.system.sizeMp        ?? 0,
          degradable:    program.system.degradable    ?? false,
        };
        if (existing) {
          existing.utility = utility;
        } else {
          slots.push({ slot: slotNum, burned: false, utility });
          slots.sort((a, b) => a.slot - b.slot);
        }
        const memUsed = slots.reduce((sum, s) => sum + (s.utility?.sizeMp ?? 0), 0);
        await deck.update({
          'system.utilitySlotsArray':        slots,
          'system.attributes.memory.used':   memUsed,
        });
      });
    });

    // Magic tab: live tradition/type filtering
    const traditionSel = html.querySelector('#sr-magic-tradition');
    const typeSel      = html.querySelector('#sr-magic-type');
    const totemWrap    = html.querySelector('.sr-magic-totem-wrap');
    const elementWrap  = html.querySelector('.sr-magic-element-wrap');
    const stemWrap     = html.querySelector('.sr-magic-stem-wrap');

    if (traditionSel) {
      const updateMagicUI = () => {
        const trad = traditionSel.value;
        const type = typeSel?.value ?? '';

        // Filter type options to those valid for the selected tradition
        if (typeSel) {
          typeSel.querySelectorAll('option').forEach(opt => {
            if (!opt.value) return;
            const entry = SR3E.magicTypes.find(t => t.name === opt.value);
            opt.style.display = (!trad || entry?.traditions.includes(trad)) ? '' : 'none';
          });
          // If the current selection is now hidden, clear it
          if (typeSel.value) {
            const entry = SR3E.magicTypes.find(t => t.name === typeSel.value);
            if (trad && !entry?.traditions.includes(trad)) typeSel.value = '';
          }
        }

        if (totemWrap)   totemWrap.style.display   = trad === 'Shamanic' ? 'flex' : 'none';
        if (elementWrap) elementWrap.style.display  = typeSel?.value === 'Elementalist' ? 'flex' : 'none';
        if (stemWrap)    stemWrap.style.display     = typeSel?.value === 'Wu Fa' ? 'flex' : 'none';
      };

      traditionSel.addEventListener('change', updateMagicUI);
      if (typeSel) typeSel.addEventListener('change', updateMagicUI);
      updateMagicUI();
    }

    // html.querySelectorAll('[data-action="rollAttr"]').forEach(el =>
    //   el.addEventListener('click', ev => SR3EActorSheet._onRollAttr.call(this, ev, el))
    // );
    // html.querySelectorAll('[data-action="rollSkill"]').forEach(el =>
    //   el.addEventListener('click', ev => SR3EActorSheet._onRollSkill.call(this, ev, el))
    // );
    // html.querySelectorAll('[data-action="rollWeapon"]').forEach(el =>
    //   el.addEventListener('click', ev => SR3EActorSheet._onRollWeapon.call(this, ev, el))
    // );
    // html.querySelectorAll('[data-action="rollInitiative"]').forEach(el =>
    //   el.addEventListener('click', () => SR3EActorSheet._onRollInitiative.call(this))
    // );
    // html.querySelectorAll('[data-action="itemCreate"]').forEach(el =>
    //   el.addEventListener('click', ev => SR3EActorSheet._onItemCreate.call(this, ev, el))
    // );
    // html.querySelectorAll('[data-action="itemEdit"]').forEach(el =>
    //   el.addEventListener('click', ev => SR3EActorSheet._onItemEdit.call(this, ev, el))
    // );
    // html.querySelectorAll('[data-action="itemDelete"]').forEach(el =>
    //   el.addEventListener('click', ev => SR3EActorSheet._onItemDelete.call(this, ev, el))
    // );
    // html.querySelectorAll('[data-action="woundBox"]').forEach(el =>
    //   el.addEventListener('click', ev => SR3EActorSheet._onWoundBox.call(this, ev, el))
    // );

    // Weapons tab: drag-and-drop section reordering
    // dragstart is on the h3 header (ev.target is the h3, not the section div)
    // dragover/drop are on the section wrapper
    let _wepDragSrc = null;
    html.querySelectorAll('h3.wep-section-hdr[draggable]').forEach(hdr => {
      hdr.addEventListener('dragstart', ev => {
        const section = hdr.closest('.weapon-section');
        if (!section) return;
        _wepDragSrc = section;
        ev.dataTransfer.effectAllowed = 'move';
        ev.dataTransfer.setData('text/plain', section.dataset.section);
        setTimeout(() => { if (_wepDragSrc) _wepDragSrc.style.opacity = '0.45'; }, 0);
      });
      hdr.addEventListener('dragend', () => {
        if (_wepDragSrc) _wepDragSrc.style.opacity = '';
        html.querySelectorAll('.weapon-section').forEach(s => s.classList.remove('wep-drag-over'));
        _wepDragSrc = null;
      });
    });
    html.querySelectorAll('.weapon-section').forEach(section => {
      section.addEventListener('dragover', ev => {
        if (!_wepDragSrc || section === _wepDragSrc) return;
        ev.preventDefault();
        ev.dataTransfer.dropEffect = 'move';
        html.querySelectorAll('.weapon-section').forEach(s => s.classList.remove('wep-drag-over'));
        section.classList.add('wep-drag-over');
      });
      section.addEventListener('dragleave', ev => {
        if (!ev.relatedTarget || !section.contains(ev.relatedTarget)) {
          section.classList.remove('wep-drag-over');
        }
      });
      section.addEventListener('drop', ev => {
        ev.preventDefault();
        if (!_wepDragSrc || _wepDragSrc === section) return;
        const allSections = [...html.querySelectorAll('.weapon-section')];
        const srcIdx  = allSections.indexOf(_wepDragSrc);
        const destIdx = allSections.indexOf(section);
        const newOrder = allSections.map(s => s.dataset.section);
        newOrder.splice(srcIdx, 1);
        newOrder.splice(destIdx, 0, _wepDragSrc.dataset.section);
        try { localStorage.setItem(`sr3e-weapons-order-${this.actor.id}`, JSON.stringify(newOrder)); } catch { /* ignore */ }
        this.render();
      });
    });

    // Cyber tab: make cyberware rows draggable onto the VCR slot
    html.querySelectorAll('[data-cyber-item-id]').forEach(row => {
      row.setAttribute('draggable', 'true');
      row.addEventListener('dragstart', ev => {
        ev.stopPropagation();
        ev.dataTransfer.setData('text/plain', JSON.stringify({
          type: 'sr3e-cyberware',
          itemId: row.dataset.cyberItemId,
        }));
        ev.dataTransfer.effectAllowed = 'copy';
        setTimeout(() => { row.style.opacity = '0.45'; }, 0);
      });
      row.addEventListener('dragend', () => { row.style.opacity = ''; });
    });

    const vcrSlot = html.querySelector('[data-vcr-drop]');
    if (vcrSlot) {
      vcrSlot.addEventListener('dragover', ev => {
        ev.preventDefault();
        vcrSlot.classList.add('sr-vcr-slot--hover');
        ev.dataTransfer.dropEffect = 'copy';
      });
      vcrSlot.addEventListener('dragleave', () => {
        vcrSlot.classList.remove('sr-vcr-slot--hover');
      });
      vcrSlot.addEventListener('drop', async ev => {
        ev.preventDefault();
        vcrSlot.classList.remove('sr-vcr-slot--hover');
        let data;
        try { data = JSON.parse(ev.dataTransfer.getData('text/plain')); } catch { return; }
        if (data.type !== 'sr3e-cyberware') return;
        const item = this.actor.items.get(data.itemId);
        if (!item) return;
        await this.actor.update({ 'system.activeVCRItemId': item.id });
      });
    }
  }

  /* ------------------------------------------------------------------ */
  /*  Drops · TODO 97                                                     */
  /* ------------------------------------------------------------------ */

  /*
   * Reported in play: "cannot drag equipment from a compendium onto a character sheet".
   *
   * ⚠ **Items already dropped fine** — from any compendium or the sidebar, onto any part of the
   * sheet, as the GM and as a player (live-checked 2026-09-13). What failed, failed SILENTLY,
   * the error going only to the browser console:
   *   · **a damaged compendium entry** — an install can carry a malformed duplicate with a null
   *     `_id` (CLAUDE.md, *Pack integrity*; this machine's install had one in 74 packs). It
   *     cannot be resolved, so core's `_onDropDocument` read `.documentName` off null and threw.
   *   · **a vehicle or drone** — an ACTOR, which core's `_onDropActor` ignores. The Vehicles
   *     tab's "Add a Vehicle" did the job; dragging it did nothing at all.
   */
  /**
   * "🔧 2" after a name — the mods installed in it (TODO 276). Its tooltip (Foundry's `data-tooltip`, which a sheet
   * shows; a plain `title` showed only a "?" cursor — reported live, 2026-10-27) lists each mod with its mount and what
   * it changes, then what they add up to. Open the item to change them. Nothing for an item with none.
   */
  static modsChip(item) {
    const rows = SR3EItemMods.rows(item);
    // A cyberlimb or eye shows how full it is on its row, amber when over — a warning, never a refusal (TODO 256, M&M p.37).
    const graded = i => game.sr3e.SR3EActor.gradedEssenceCost(game.sr3e.SR3EActor.baseEssenceCost(i), i.system?.grade);
    const fill = CyberCapacity.fill(item.toObject?.() ?? item, graded);
    if (!rows.length && !fill) return '';
    const fillText = fill ? ` <span style="${fill.over ? 'color:var(--sr-amber)' : 'color:var(--sr-dim)'};font-size:10px">${fill.over ? '⚠ ' : ''}${foundry.utils.escapeHTML(fill.text)}</span>` : '';
    return ` <span class="sr-mod-count" data-tooltip="${foundry.utils.escapeHTML(SR3EActorSheet.modsTooltip(item, rows))}" data-tooltip-direction="UP">🔧${rows.length}</span>${fillText}`;
  }

  /** "🦾" after cyberware built into a cyberlimb, "Top/Under" after a weapon mod (TODOs 256/259, mods ruling Q22). */
  static markChip(item) {
    const c = ModMarkings.chip(item);
    if (!c) return '';
    return ` <span class="sr-mod-mark" data-tooltip="${foundry.utils.escapeHTML(c.tip)}">${foundry.utils.escapeHTML(c.text)}</span>`;
  }

  /** "⚠ needs repair" after a gun whose barrel a failed gas-vent removal destroyed (TODO 277). */
  static repairChip(item) {
    const r = ModRemoval.needsRepair(item);
    if (!r) {   // a weapon a called shot, a blast or a drop marked but did not put out of action (TODO 367)
      const hurt = WeaponDamage.chipText(WeaponDamage.record(item));
      return hurt ? ` <span class="sr-mod-repair" data-tooltip="${foundry.utils.escapeHTML(`${hurt}. Clear it on the weapon's sheet once it is repaired.`)}">⚠ ${foundry.utils.escapeHTML(hurt)}</span>` : '';
    }
    return ` <span class="sr-mod-repair" data-tooltip="${foundry.utils.escapeHTML(`${r.reason ?? 'Damaged'} — needs repair. Clear it on the gun's sheet once it is repaired.`)}">⚠ needs repair</span>`;
  }

  /** The chip's tooltip, as HTML: one line per mod, the totals, and where to change them. */
  static modsTooltip(item, rows = SR3EItemMods.rows(item)) {
    const esc = v => foundry.utils.escapeHTML(String(v ?? ''));
    const lines = rows.map(r => `${r.mount ? `<em>${esc(r.mount)}</em> · ` : ''}${esc(r.name)}${r.changes ? ` — ${esc(r.changes)}` : ''}`);
    const eff = ItemMods.effective(item);
    const total = Object.keys(eff).map(t => esc(ItemMods.describe(t, eff[t]))).join('<br>');
    // A gun's FCU (CC p.80, TODO 360): what the mods use, what is left, in amber when over.
    const fcu = item.type === 'firearm' ? Gunsmithing.gunFcu(item.toObject?.() ?? item) : null;
    const fcuLine = fcu && fcu.base !== null ? `<br>FCU ${fcu.used} used · ${fcu.left} left of ${fcu.base}${Gunsmithing.fcuOverrun(fcu.base, fcu.used) ? ' ⚠ over' : ''}` : '';
    const graded = i => game.sr3e.SR3EActor.gradedEssenceCost(game.sr3e.SR3EActor.baseEssenceCost(i), i.system?.grade);
    const cap = item.type === 'cyberware' ? CyberCapacity.fill(item.toObject?.() ?? item, graded) : null;
    const capLine = cap ? `<br>Holds ${esc(cap.text)}${cap.over ? ' ⚠ over capacity (M&M p.37)' : ''}` : '';
    return `<strong>${rows.length ? 'Installed mods' : 'Nothing installed'}</strong><br>${lines.join('<br>')}${capLine}${total ? `<hr>${total}` : ''}${fcuLine}<br><small>Open ${esc(item.name)} to change them.</small>`;
  }

  async _onDrop(event) {
    try {
      return await super._onDrop(event);
    } catch (err) {
      console.error('SR3E | drop failed:', err);
      ui.notifications.warn(SR3EActorSheet.dropFailureMessage(err));
      return null;
    }
  }

  async _onDropDocument(event, document) {
    if (!document) {
      ui.notifications.warn(SR3EActorSheet.dropFailureMessage(null));
      return null;
    }
    // A mod dropped on a row of something that holds mods goes INTO it (TODO 276): a gas vent on the gun's row, an
    // armour option on the helmet's. Only an item that is a mod — tagged (`ModFor.of`) or carrying changes — so dragging a
    // gun over another gun still just sorts. Anything else dropped on a row lands in the inventory as before.
    const hostId = event.target?.closest?.('.item-row[data-item-id]')?.dataset.itemId;
    const host = hostId ? this.actor.items.get(hostId) : null;
    if (document.documentName === 'Item' && host && host.id !== document.id && ItemMods.isHost(host)
        && (ModFor.of(document) || ItemMods.modifiersOf(document).length)) {
      return SR3EItemMods.install(host, document);
    }
    return super._onDropDocument(event, document);
  }

  /** A vehicle or drone dropped on a character is theirs to drive: deploy it (from a
   *  compendium) or link it (from the world), through the GM like "Add a Vehicle". */
  async _onDropActor(event, dropped) {
    if (dropped?.type !== 'vehicle') {
      ui.notifications.info(`${dropped?.name ?? 'That'} is a character, not equipment — it can't be added to a sheet. `
        + 'Contacts go on the Contacts tab.');
      return null;
    }
    if (!this.actor.isOwner) return null;
    // ⚠ The id comes from the DRAG DATA's uuid first: an install with drifted packs can load a
    // compendium document whose own `_id` is null (seen on this machine's install, 2026-09-13)
    // while its key — the id the uuid names — is fine.
    const dragged = foundry.applications.ux.TextEditor.implementation.getDragEventData(event)?.uuid;
    const packId = String(dragged ?? '').split('.').pop() || dropped.id;
    const { SR3EQuery } = game.sr3e;
    let result;
    try {
      result = dropped.pack
        ? await SR3EQuery.asGM('sr3e.actor.create', { driverActorId: this.actor.id, source: `${dropped.pack}|${packId}`, name: null })
        : await SR3EQuery.asGM('sr3e.vehicle.link', { vehicleId: dropped.id, driverActorId: this.actor.id });
    } catch (err) {
      console.error('SR3E | vehicle drop failed:', err);
      ui.notifications.error('Could not add the vehicle — is a GM connected?');
      return null;
    }
    this.render(false);
    ui.notifications.info(`${dropped.name} ${dropped.pack ? 'added' : 'linked'} — see the Vehicles tab.`);
    return result ?? null;
  }

  /** What to tell someone whose drop could not be read. Static so it can be tested. */
  static dropFailureMessage(err) {
    const msg = String(err?.message ?? '');
    return /resolve Document|UUID|null/i.test(msg) || !err
      ? 'That entry could not be read — it looks like a damaged duplicate. Use the other copy with the same name '
        + 'in the compendium list. (GM: `npm run packs:check` finds these; `packs:fix` removes them with Foundry closed.)'
      : `Could not add that: ${msg}`;
  }

  /* ------------------------------------------------------------------ */
  /*  HTML builders                                                       */
  /* ------------------------------------------------------------------ */

  _buildSheet(actor, sys) {
    return `
      <div class="sr3e-inner">
        ${this._header(actor, sys)}
        ${this._tabs()}
        <div class="sheet-body">
          ${this._tabBio(sys)}
          ${this._tabAttributes(sys)}
          ${this._tabSkills(actor)}
          ${this._tabWeapons(actor)}
          ${this._tabArmor(actor, sys)}
          ${this._tabMagic(actor, sys)}
          ${this._tabGear(actor)}
          ${this._tabContacts(actor)}
          ${game.sr3e.SR3EEdgesFlaws.tabHtml(actor, { active: this._activeTab === 'edges' })}
          ${this._tabVehicles(actor)}
          ${this._tabCyber(actor, sys)}
          ${this._tabMatrix(actor, sys)}
          ${this._tabStored(actor)}
          ${this._tabLedger(actor)}
        </div>
      </div>`;
  }

  _carryWeight(actor) {
    const CARRY_TYPES = new Set(['firearm', 'melee', 'projectile', 'thrown', 'armor', 'gear', 'ammunition', 'cyberdeck']);
    return actor.items
      .filter(i => CARRY_TYPES.has(i.type) && !i.getFlag('The2ndChumming3e', 'stored'))
      .reduce((sum, i) => sum + (i.system.weight ?? 0), 0);
  }

  _header(actor, sys) {
    const w          = sys.wounds ?? {};
    const isTemplate    = actor.getFlag('The2ndChumming3e', 'isTemplate');
    const compSrc       = !!actor._stats?.compendiumSource;
    const appearsInUI   = game.sr3e.isLiveActor(actor);

    const str     = sys.attributes?.strength?.value ?? 0;
    const carried = this._carryWeight(actor);
    let warningLine = '';
    if (str > 0 && carried >= str * 10) {
      warningLine = `<span style="display:block;font-size:10px;color:var(--sr-red);line-height:1.2">Incurring Damage</span>`;
    } else if (str > 0 && carried >= str * 5) {
      warningLine = `<span style="display:block;font-size:10px;color:var(--sr-amber);line-height:1.2">Encumbered</span>`;
    }
    const weightDisplay = `<span style="color:var(--sr-muted)">${carried.toFixed(1)} kg</span>${warningLine}`;

    const body         = sys.attributes?.body?.value ?? 0;
    const overflowVal  = w.overflow?.value ?? 0;
    const isDead       = game.sr3e.SR3EActor.deadFromOverflow(overflowVal, game.sr3e.EdgesFlaws.deathThreshold(body, sys.derived?.edgeFlaw));   // Will to Live adds boxes (SRComp p.22)
    // ⚠ TODO 138: the wound row's text that comes and goes with damage (☠ DEAD, "unconscious",
    // the TN/Init modifier) is rendered LAST in the row, after 🩹 Healing, Stim and Carry. Placed
    // before them, it pushed the Healing button sideways every time a character was hurt.
    const deadHtml     = isDead
      ? `<span style="color:var(--sr-red);font-weight:bold;font-size:12px;letter-spacing:1px;margin-left:6px;">☠ DEAD</span>`
      : '';

    return `
      <header class="sheet-header">
        <div class="portrait-wrap">
          <img class="profile-img" src="${actor.img}" title="${actor.name}" data-action="editImage" data-edit="img"/>
        </div>
        <div class="header-fields">
          <div class="header-top">
            <input class="actor-name" type="text" name="name" value="${foundry.utils.escapeHTML(actor.name ?? "")}"/>
            ${/* Professional Rating · TODO 83. A read-only badge, shown ONLY when set — it is
                * the first number a GM wants when they open one of the 62 Little Black Book
                * archetypes, and it is meaningless on a player character. Editing lives on the
                * Bio tab; duplicating the input here would give the field two `name`
                * attributes, which makes FormDataExtended return an array and breaks the
                * save (the same trap as Recoil Compensation — see `_inlineField`'s callers). */ ''}
            ${(sys.professionalRating ?? 0) > 0
              ? `<span class="sr3e-pr-badge" title="Professional Rating — how capable this archetype is">
                   PR ${sys.professionalRating}</span>`
              : ''}
            ${['character', 'npc'].includes(actor.type) ? game.sr3e.SR3EVisibleThreat.badgeHtml(actor) : ''}
            <div class="sr3e-template-controls">
              ${isTemplate === true
                ? `<span class="sr3e-template-badge">TEMPLATE</span>
                   <button type="button" class="sr3e-template-btn" data-action="deployTemplate" title="Create a working copy with the template flag removed">Deploy Copy</button>
                   <button type="button" class="sr3e-template-btn sr3e-template-btn-remove" data-action="toggleTemplate" title="Remove template flag — actor will appear in combat targeting">Remove Flag</button>`
                : !appearsInUI
                  ? `<button type="button" class="sr3e-template-btn sr3e-live-btn" data-action="markAsLive" title="Mark as live actor — will appear in targeting and linking dialogs">Mark as Live</button>`
                  : `<button type="button" class="sr3e-template-btn sr3e-template-mark" data-action="toggleTemplate" title="Mark as template — hides from combat targeting dialogs">Mark as Template</button>`
              }
            </div>
          </div>
          <div class="wound-tracks">
            ${(() => {
              // The GM needs to know the player is looking at "?" — otherwise they narrate
              // "you're badly hurt" to someone whose sheet says nothing, or forget to narrate
              // at all. Shown only to the GM, and only while it is actually in effect.
              if (!game.user.isGM) return '';
              let on = false;
              try { on = game.settings.get('The2ndChumming3e', 'painEditorHidesWounds') === true; } catch { return ''; }
              if (!on) return '';
              const engaged = (actor.system?.derived?.activeAugmentations ?? [])
                .some(a => a.kind === 'toggle' && /pain editor/i.test(a.name ?? ''));
              return engaged ? `<div class="wound-gm-note">👁 Pain Editor engaged — the player
                sees "?" here. You are keeping track (M&amp;M p.71).</div>` : '';
            })()}
            ${/* TODO 324: the record sheet's Condition Monitor (SR3 p.125-126) — Stun over Physical, the level
                * names over and under, the modifiers in boxes 1/3/6, a bracket for Stun's overflow into Physical,
                * and the Physical Damage Overflow box. Same fields, same clicks. */ ''}
            <div class="sr-cm">
              <div class="sr-cm-hdr">Condition Monitor</div>
              ${this._cmLevels('stun')}
              ${this._cmButtons('stun')}
              <div class="sr-cm-strips">
              ${this._woundTrack('stun', 'Stun', w.stun?.value ?? 0, 10)}
              ${this._woundTrack('physical', 'Physical', w.physical?.value ?? 0, 10)}
              </div>
              ${this._cmButtons('physical')}
              ${this._cmLevels('physical')}
              <div class="sr-cm-overflow${isDead ? ' sr-cm-dead' : ''}">
                <span>Physical Damage Overflow</span>
                <input type="number" name="system.wounds.overflow.value" value="${overflowVal}" min="0"
                  title="Dead if this exceeds Body (${body}) — SR3 p.126"/>
                <span class="sr-cm-body">/ Body ${body}</span>
              </div>
            </div>
            <div class="wound-actions">
            <button type="button" class="btn-sm" data-action="openHealing"
                    title="Guided healing: stabilize, first aid, magic, a doctor, healing stages and the bill (SR3 pp.126-129)">🩹 Healing</button>
            <button type="button" class="btn-sm" data-action="openPerception"
                    title="Perception Test: Intelligence dice against TN 4 and the Perception Test Modifiers — the GM names the number (SR3 p.231-232)">👁 Perception</button>
            ${/* TODO 317: up here beside 👁 Perception, off the Bio tab (requested at the table 2026-11-22). */ ''}
            <button type="button" class="btn-sm" data-action="buyGear"
                    title="Buy gear — legal items at the store, the rest through a contact; the system routes it (SR3 pp.272-273)">🛒 Buy gear…</button>
            <button type="button" class="btn-sm" data-action="street" title="Officer check and fines, ID check, permits, fencing (SR3 pp.237-239, 273-274)">⚖ Street</button>
            <button type="button" class="btn-sm" data-action="openSurprise"
                    title="Surprise Test: Reaction dice against TN 4, −2 for an ambusher; Lightning Reflexes, Combat Paralysis and Deaf are applied (SR3 p.109)">⚡ Surprise</button>
            <span class="wound-mod-display">
              Stim: <input type="number" name="system.stimBonus" value="${sys.stimBonus ?? 0}" min="0"
                style="width:36px;text-align:center;background:var(--sr-surface);border:1px solid var(--sr-border);border-radius:var(--r);color:var(--sr-text);padding:1px 2px;font-size:12px;"
                title="Wound modifier reduction from stim patches or drugs (does not heal wounds)"/>
            </span>
            ${(() => { const rb = sys.attributes?.reaction?.reactionBonus ?? 0; return rb !== 0 ? `<span class="wound-mod-display" style="color:var(--sr-accent)">Init Mod: <strong>${rb > 0 ? '+' : ''}${rb}</strong></span>` : ''; })()}
            <span class="wound-mod-display">
              Carry: <strong>${weightDisplay}</strong>
            </span>
            </div>
            ${deadHtml}
            ${(() => {
              const wm    = sys.woundMod    ?? 0;
              const stim  = sys.stimBonus   ?? 0;
              const rawWm = sys.rawWoundMod ?? wm;
              if ((w.stun?.value ?? 0) >= 10 || (w.physical?.value ?? 0) >= 10)
                return `<span class="wound-mod-display" style="color:var(--sr-red)">unconscious</span>`;
              if (rawWm < 0 && stim > 0) {
                const effStr = wm < 0 ? `TN+${-wm}, Init${wm}` : 'fully negated';
                const col    = wm < 0 ? 'var(--sr-amber)' : 'var(--sr-green)';
                return `<span class="wound-mod-display" style="color:${col}">Raw TN+${-rawWm} − Stim ${stim} → ${effStr}</span>`;
              }
              if (wm < 0)
                return `<span class="wound-mod-display" style="color:var(--sr-red)">TN+${-wm}, Init${wm}</span>`;
              return '';
            })()}
          </div>
        </div>
      </header>`;
  }

  /**
   * Species — fixed at character generation, so NOT editable by players.
   *
   * ⚠ **A player sees the same dropdown, disabled and with NO `name`.** Disabled alone is
   * not the guarantee: whether a disabled control is submitted is up to the form-data
   * builder, and a tampered DOM can re-enable it. A control without a name cannot write to
   * `system.metatype` at all.
   *
   * ⚠ **The GM gets a working dropdown**, because an NPC built in Foundry rather than imported has no
   * other way to be anything but human, and two rules read this field — the karma-pool rate
   * and the racial limits. It used to be free text, so a typo ("Trol") silently read as human
   * in both.
   *
   * ⚠ **A value outside the list is kept as its own option.** Without that, a select showing
   * "Human" for an unrecognised stored value would write "human" back the next time the GM
   * edited ANY other field on the sheet, since submit-on-change sends the whole form.
   */
  _speciesField(metatype) {
    const list  = game.sr3e?.SR3E?.metatypes ?? [];
    const cur   = String(metatype ?? '').trim().toLowerCase() || 'human';
    const known = list.find(m => m.value === cur);
    const opts = list.map(m =>
      `<option value="${m.value}" ${m.value === cur ? 'selected' : ''}>${m.label}</option>`);
    if (!known) opts.unshift(`<option value="${metatype}" selected>${metatype} (unrecognised)</option>`);
    const gm = game.user.isGM;
    return `<label class="inline-field">Species
      <select ${gm ? 'name="system.metatype"' : 'disabled'} style="width:100px"
        data-tooltip="Fixed at character generation.${gm ? ' GM only.' : ''}">${opts.join('')}</select>
    </label>`;
  }

  _inlineField(label, name, value, type = 'text', width = 80) {
    // TODO 218: a GM-only field (Good/Total Karma) is read-only and UNNAMED for everyone else, so the
    // sheet's submit — which sends every named input — cannot carry it.
    if (!GmOnlyFields.canEdit(name, game.user.isGM)) {
      return `<label class="inline-field">${label}
      <input type="${type}" value="${value ?? ''}" style="width:${width}px" readonly disabled
             title="Only the GM edits this. Spending it through the roll options and the Spend Karma calculator still works."/>
    </label>`;
    }
    return `<label class="inline-field">${label}
      <input type="${type}" name="${name}" value="${value ?? ''}" style="width:${width}px"/>
    </label>`;
  }

  /**
   * Strip the GM-only fields (Karma Pool, Good Karma, Total Karma) from a non-GM's sheet submit · TODO 218.
   * The inputs are already unnamed for them; this closes the rest of the hole.
   */
  _prepareSubmitData(event, form, formData, updateData) {
    return GmOnlyFields.strip(super._prepareSubmitData(event, form, formData, updateData), game.user.isGM);
  }

  /**
   * One edit reaches the actor twice: `_onFieldChange` saves the field, then `submitOnChange` sends the whole form. Sent together,
   * both compared against the OLD actor, so a rule that reacts to a change fired twice (two "leaving a domain" cards, 2026-12-23).
   * The form waits for the field's own save, and then differs only in what that save did not cover.
   */
  async _processSubmitData(event, form, submitData, options) {
    const saving = this._fieldSave;
    try { await saving; } catch { /* reported by its own save */ }
    return super._processSubmitData(event, form, submitData, options);
  }

 /**
  * One wound track.
  *
  * ⚠ **A Pain Editor can conceal this from its owner** · M&M p.71 — "the player should not be
  * told how much damage has been inflicted upon his character. The gamemaster should secretly
  * keep track." Gated behind the `painEditorHidesWounds` world setting, OFF by default: a
  * player who cannot see their own wounds is real friction if the GM forgets to narrate them.
  *
  * ⚠ **A CURTAIN, NOT A LOCK.** Foundry sends owned actor data to the client, so a player who
  * opens the console reads `actor.system.wounds` regardless. This hides the display and
  * nothing else — which is exactly what the book asks for, a GM bookkeeping convention rather
  * than enforcement. Do not describe it to a table as though the numbers were protected.
  *
  * ⚠ **There is no damage threshold.** Concealment is total while engaged; the book's ways out
  * are a Biotech (4) Test, a biomonitor implant, or falling unconscious at Deadly Physical.
  */
 _woundTrack(track, label, value, max) {
  const conceal = this._woundsConcealed();
  const boxes = Array.from({ length: max }, (_, i) => {
    const n = i + 1;
    const marks = this._cmMark(track, n);
    // ⚠ A concealed box carries NO data-action, so it cannot be clicked. A blank but still
    // clickable box would let a player probe the real value one click at a time — a worse
    // leak than simply showing them.
    if (conceal) return `<div class="wound-box wound-box-hidden" title="Concealed — Pain Editor or Damage Compensators (M&amp;M p.71)">${marks}</div>`;
    const cls = n <= value ? 'wound-box filled' : 'wound-box';
    return `<div class="${cls}" data-action="woundBox" data-track="${track}" data-box="${n}">${marks}</div>`;
  }).join('');

  return `<div class="wound-track sr-cm-row sr-cm-${track}">
      <span class="wound-track-label">${label}</span>
      <div class="wound-boxes">${boxes}</div>
      ${conceal ? `<span class="wound-concealed-note" title="Pain Editor engaged or Damage Compensators installed — M&amp;M p.71. A Perception (6) or Biotech (4) Test can reveal it.">?</span>`
        : `<button type="button" class="damage-btn damage-btn-heal" data-action="healDamage" data-track="${track}" title="Heal 1 box">−</button>`}
  </div>`;
}

 /** The small print inside one Condition Monitor box (TODO 324) — `ConditionMonitor.mark`. */
 _cmMark(kind, n) {
   const m = ConditionMonitor.mark(kind, n);
   if (!m) return '';
   if (m.end) return `<span class="sr-cm-mark sr-cm-end">${m.end.join('<br>')}</span>`;
   return `<span class="sr-cm-mark">+${m.tn} TN<br>${m.init} Init</span>`;
 }

 /**
  * L/M/S/D over the box each one reaches — over the Stun strip, under the Physical strip (maintainer, 2026-12-01).
  * None while the track is concealed (a button would let a player probe it).
  */
 _cmButtons(track) {
   if (this._woundsConcealed()) return '';
   const btns = ConditionMonitor.levels(track).map(l =>
     `<button type="button" class="damage-btn" style="grid-column:${l.box}" data-action="applyDamage" data-track="${track}"
       data-amount="${l.box}" title="${l.label} (${l.key}) — adds ${l.box} box${l.box > 1 ? 'es' : ''}">${l.key}</button>`).join('');
   return `<div class="sr-cm-levels sr-cm-level-btns"><span></span><div class="sr-cm-level-grid">${btns}</div></div>`;
 }

 /** The level names over (Stun) or under (Physical) a strip, each at its box (TODO 324). */
 _cmLevels(kind) {
   const cells = ConditionMonitor.levels(kind)
     .map(l => `<span style="grid-column:${l.box}">${l.label}</span>`).join('');
   return `<div class="sr-cm-levels sr-cm-levels-${kind}"><span></span><div class="sr-cm-level-grid">${cells}</div></div>`;
 }

 /**
  * Should this viewer see `?` instead of the wound track?
  *
  * Only when the setting is on, a Pain Editor is engaged, and the viewer is NOT a GM. The GM
  * always sees the real numbers — they are the one keeping track.
  */
 _woundsConcealed() {
   if (game.user.isGM) return false;
   let on = false;
   try { on = game.settings.get('The2ndChumming3e', 'painEditorHidesWounds') === true; }
   catch { return false; }          // setting not registered yet during an early render
   if (!on) return false;
   // Damage Compensators too (TODO 116, reported in play): M&M p.71 suggests the GM track the
   // damage *"letting the player know that a hit has occurred, but not the severity of it"* —
   // the same curtain as the Pain Editor, but PASSIVE: installed is enough, nothing to engage.
   if ((this.actor.system?.derived?.damageCompensators ?? 0) > 0) return true;
   return (this.actor.system?.derived?.activeAugmentations ?? [])
     .some(a => a.kind === 'toggle' && /pain editor/i.test(a.name ?? ''));
 }

  _tabs() {
    const tabs = [
      ['bio',         'Bio'],
      ['attributes',  'Attributes'],
      ['skills',      'Skills'],
      ['weapons',     'Weapons'],
      ['armor',       'Armor'],
      ['magic',       'Magic'],
      ['gear',        'Gear'],
      ['vehicles',    'Vehicles'],
      ['cyber',       'Cyber'],
      ['matrix',      'Matrix'],
      ['stored',      'Storage'],
      ['contacts',    'Contacts'],
      ['edges',       '⚖ Edges/Flaws'],
      ['ledger',      '📒 Ledger'],
    ];
    return `<nav class="sheet-tabs">
      ${tabs.map(([id, label]) =>
        `<a class="tab-btn ${this._activeTab === id ? 'active' : ''}"
            data-action="switchTab" data-tab="${id}">${label}</a>`
      ).join('')}
    </nav>`;
  }

  _tabAttributes(sys) {
  const attr    = sys.attributes ?? {};
  const d       = sys.derived    ?? {};

  // Essence override state, for the two controls below. `lost` is nullable: null means no
  // override has ever been recorded, so the value follows installed cyberware instead.
  const essLost      = attr.essence?.lost ?? null;
  const essInstalled = game.sr3e.SR3EActor.installedEssenceCost(this.actor.items);
  const essGM        = game.user.isGM;   // the Essence controls are the GM's — see the block below
  // Essence holes (M&M p.150, TODO 53) — shown to everyone, cleared only by the GM.
  const holeTotal     = game.sr3e.EssenceHoles.of(sys);
  const holeThreshold = game.sr3e.EssenceHoles.THRESHOLD_MOD;
  // TODO 103: warn below 1, danger at 0 or less. Shown, never enforced. The wording quotes the
  // books because the "below 1 needs drugs" reading does not survive them — see essenceState.
  const isCyberzombie = !!sys.cybermancy?.is;
  const essState   = game.sr3e.SR3EActor.essenceState(attr.essence?.value ?? 6, { cybermancy: isCyberzombie });
  const essWarning = essState === 'cyberzombie'
    ? ' | ⚠ Cyberzombie: held together by cybermancy (M&amp;M pp.50-54). Chronic Dissociation Syndrome is graded by how far below 0 this sits (p.59).'
    : essState === 'dead'
    ? ' | ⚠ Essence 0 or less: “the spirit slips away and the body dies” unless done by cybermancy in a delta clinic (SR3 p.55; M&amp;M p.50, p.54).'
    : essState === 'low'
      ? ' | ⚠ Below 1: legal (“it may be less than 1”, SR3 p.55) but any further loss that reaches 0 kills.'
      : '';
  const isAdept = (sys.magicType ?? '') === 'Adept';
  const cb      = d.cyberBonus  ?? {};
  const ab      = d.adeptBonus  ?? {};
  const rb      = d.racialBonus ?? {};

  // Shorthands for tooltip formulas
  const _v = key => attr[key]?.value ?? 0;
  const qui = _v('quickness'), intl = _v('intelligence'), wil = _v('willpower'),
        cha = _v('charisma'),  mag  = _v('magic'),        rea = attr.reaction?.value ?? 0;
  const reactionBase  = attr.reaction?.base ?? 0;
  const reactionBonus = attr.reaction?.reactionBonus ?? 0;

  // Core attributes (2 columns)
  const coreAttrs = [
    ['body','Body'], ['quickness','Quickness'], ['strength','Strength'],
    ['charisma','Charisma'], ['intelligence','Intelligence'], ['willpower','Willpower']
  ];
  const _cyberKey = { body: 'bod', quickness: 'qui', strength: 'str', charisma: 'cha', intelligence: 'int', willpower: 'wil' };

  /* Hover explanations · TODO 100 (requested in play: "when you moused over the modifiers it
   * explained what's going on"). Every chip names the items behind it, read from
   * `derived.attributeSources` — recorded as each bonus was applied, so the words cannot
   * disagree with the sums. */
  const SA      = game.sr3e.SR3EActor;
  const _title  = text => String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/\n/g, '&#10;');
  const _named  = (srcs, kinds, head) => {
    const hits = (srcs ?? []).filter(x => kinds.includes(x.kind) && x.amount);
    return _title([head, ...hits.map(x => `${x.amount > 0 ? '+' : '−'}${Math.abs(x.amount)}  ${x.label}${x.note ? ` (${x.note})` : ''}`)].join('\n'));
  };
  const _signed = n => (n > 0 ? `+${n}` : `−${Math.abs(n)}`);
  const wornArmour = SA.wornArmorItems(this.actor).map(i => `${i.name} (${i.system?.ballistic ?? 0}/${i.system?.impact ?? 0})`);

  const attrBlocks = coreAttrs.map(([key, label]) => {
    const base     = attr[key]?.base ?? 3;
    const aug      = cb[_cyberKey[key]] ?? 0;
    const adept    = isAdept ? (ab[_cyberKey[key]] ?? 0) : 0;
    const racial   = rb[_cyberKey[key]] ?? 0;
    const srcs     = d.attributeSources?.[key] ?? [];
    // Attribute Boost and switched-on cyberware (Adrenal Pump, Pain Editor) change the VALUE but
    // had no chip, so the sheet's total disagreed with what every roll used. Shown now.
    const live     = SA.attributeSourceSum(srcs, ['boost', 'triggered', 'drug']);
    const total    = attr[key]?.value ?? (base + adept + aug + racial);
    const showTotal = aug !== 0 || adept !== 0 || racial !== 0 || live !== 0;
    const breakdown = _title(SA.attributeBreakdown({ label, base, sources: srcs, total }));
    /* ⚠ An illegal rating is shown, never corrected (TODO 102). SR3 p.55: *"none of a
     * character's Physical or Mental Attributes can be lower than 1"* — these six. Magic,
     * Essence and Reaction "follow their own rules", and Magic 0 is every mundane character, so
     * they are never flagged. `min="0"` so a stored 0 is not an invalid control the form fights. */
    const belowMin = base < 1;
    return `
    <div class="attr-block${belowMin ? ' attr-below-min' : ''}"
         ${belowMin ? `title="${label} ${base} — Physical and Mental Attributes may not be below 1 (SR3 p.55). Fix the build."` : ''}>
      <span class="attr-label">${label}${belowMin ? ' ⚠' : ''}</span>
      <div class="attr-row">
        <input class="attr-input" type="number" name="system.attributes.${key}.base"
               value="${base}" min="0" max="30" title="${belowMin ? 'Below the minimum of 1 (SR3 p.55)' : 'Base'}"/>
        ${adept !== 0 ? `<span class="attr-force-sep">${adept > 0 ? '+' : '−'}</span>
        <span class="attr-adept" title="${_named(srcs, ['adept'], 'Adept powers')}">${Math.abs(adept)}</span>` : ''}
        ${aug !== 0 ? `<span class="attr-force-sep">${aug > 0 ? '+' : '−'}</span>
        <span class="attr-aug" title="${_named(srcs, ['cyber', 'bio'], 'Cyberware and bioware')}">${Math.abs(aug)}</span>` : ''}
        ${racial > 0 ? `<span class="attr-force-sep">+</span>
        <span class="attr-aug" title="Troll dermal armor (SR3 p.56)">${racial}</span>` : ''}
        ${live !== 0 ? `<span class="attr-force-sep">${live > 0 ? '+' : '−'}</span>
        <span class="attr-live" title="${_named(srcs, ['boost', 'triggered', 'drug'], 'Running now')}">${Math.abs(live)}</span>` : ''}
        ${showTotal ? `<span class="attr-force-total" title="${breakdown}">(${total})</span>` : ''}
        ${key === 'quickness' && (d.armorQuicknessTN ?? 0) > 0 ? `<span class="attr-enc-penalty" title="${_title(`Layered armour — ${wornArmour.join(' + ')}\nWorn Ballistic ${d.armorSumBallistic} exceeds Quickness by ${d.armorQuicknessTN}: ${_signed(d.armorQuicknessTN)} TN to Quickness tests and Quickness-linked skills, and Quickness counts ${d.armorQuicknessTN} lower for movement (SR3 p.285).\nQuickness itself is not lowered — armour costs Combat Pool dice instead.`)}">+${d.armorQuicknessTN} TN</span>` : ''}
        <i class="fas fa-dice-d6 rollable" data-action="rollAttr" data-attr="${key}"
           title="Roll ${label} — Shift-Click for physical dice"></i>
      </div>
    </div>`;
  }).join('');

  return `<div class="tab ${this._activeTab === 'attributes' ? 'active' : ''}" data-tab="attributes" style="overflow-y:auto">
    <div class="attributes-grid">
      ${attrBlocks}

      <!-- Magic -->
      <div class="attr-block attr-special">
        <span class="attr-label">Magic</span>
        <div class="attr-row">
          <input class="attr-input" type="number" name="system.attributes.magic.base"
                 value="${attr.magic?.base ?? 0}" min="0" max="12" title="Base"/>
          ${isAdept && (ab.mag ?? 0) > 0 ? `<span class="attr-force-sep">+</span>
          <span class="attr-adept" title="${_named(d.attributeSources?.magic, ['adept'], 'Adept powers')}">${ab.mag}</span>` : ''}
          <span class="attr-mod">${attr.magic?.value ?? 0}</span>
          <!-- Magic Tests are real - Attribute Boost's activation is one (p.168) - and
               _onRollAttr's generic branch already reads magic.value. Offered only to the
               Awakened, since a Magic of 0 rolls nothing.
               ⚠ Essence deliberately gets NO icon: it is a resource that is spent and
               derived, never rolled. An icon there would be an affordance for a test that
               does not exist. -->
          ${(attr.magic?.value ?? 0) > 0 ? `<i class="fas fa-dice-d6 rollable"
             data-action="rollAttr" data-attr="magic"
             title="Roll Magic - Shift-Click for physical dice"></i>` : ''}
        </div>
        ${game.sr3e.SR3EActor.tempMagicLoss(this.actor) > 0 ? `<button type="button" class="btn-sm sr-regain-magic" data-action="regainMagic" style="font-size:10px;color:var(--sr-red)"
          title="Magic a spirit or an astral barrier took off for now (SR3 pp.176, 189). It comes back at 1 point an hour while not projecting. Click when an hour has passed: +1; Shift-Click: all of it.">−${game.sr3e.SR3EActor.tempMagicLoss(this.actor)} for now ↺</button>` : ''}
      </div>

      <!-- Reaction (derived: floor((QUI+INT)/2) + bonus) -->
      <div class="attr-block attr-special"
           title="${_title(SA.attributeBreakdown({ label: 'Reaction', total: rea, base: reactionBase,
             baseLabel: `(Quickness ${d.reactionInputs?.quickness ?? qui} + Intelligence ${d.reactionInputs?.intelligence ?? intl}) ÷ 2 =`,
             sources: [...(reactionBonus ? [{ label: 'Manual bonus (drugs, etc.)', amount: reactionBonus, kind: '' }] : []),
                       ...(d.attributeSources?.reaction ?? [])] }))}">
        <span class="attr-label" style="color:var(--sr-amber)">Reaction</span>
        <div class="attr-row">
          <span class="attr-derived" style="color:var(--sr-amber)">${attr.reaction?.base ?? 0}</span>
          <span class="attr-force-sep" title="Manual bonus (drugs, etc.)">+</span>
          <input class="attr-input attr-force" type="number" name="system.attributes.reaction.reactionBonus"
                 value="${attr.reaction?.reactionBonus ?? 0}" title="Manual reaction bonus (drugs, etc.)"/>
          ${isAdept && (ab.rea ?? 0) > 0 ? `<span class="attr-force-sep">+</span>
          <span class="attr-adept" title="${_named(d.attributeSources?.reaction, ['adept'], 'Adept powers')}">${ab.rea}</span>` : ''}
          ${(cb.rea ?? 0) > 0 ? `<span class="attr-force-sep">+</span>
          <span class="attr-aug" title="${_named(d.attributeSources?.reaction, ['cyber', 'bio'], 'Cyberware and bioware')}">${cb.rea}</span>` : ''}
          <!-- TODO 72. Reaction is derived, so it renders outside the coreAttrs grid and
               never got the grid's roll icon - but _onRollAttr has ALWAYS had a reaction
               branch, reading reaction.value and falling back to floor((QUI+INT)/2). The
               handler was written for this; only the affordance was missing.
               Reaction Tests are ordinary: Surprise (p.108), Missile Parry (p.170), and the
               Chase and Driving flows lean on Reaction throughout. -->
          <i class="fas fa-dice-d6 rollable" data-action="rollAttr" data-attr="reaction"
             title="Roll Reaction — Shift-Click for physical dice"></i>
        </div>
      </div>

      <!-- Essence -->
      <!--
        Two controls, deliberately. The top box is the familiar Essence number and writes
        through _preUpdate, which converts it into the loss it implies. The second is the
        stored loss itself, so a GM fixing a mistake can see and set the number that
        actually persists rather than inferring it from a subtraction. The reset arrow
        clears the override so Essence follows installed cyberware again.
      -->
      <div class="attr-block attr-special${essState === 'ok' ? '' : ` essence-${essState}`}"
           title="Essence ${attr.essence?.value ?? 6} = base ${attr.essence?.base ?? 6} − ${essLost === null ? `${essInstalled} installed (not overridden)` : `${essLost} lost`}${(d.totalBioIndex??0) > 0 ? ` | Bio Index ${d.totalBioIndex} / ${d.bioIndexCapacity} capacity` : ''}${essWarning}">
        <span class="attr-label" style="color:var(--sr-amber)">Essence${essState === 'ok' ? '' : ' ⚠'}</span>
        <!-- ⚠ GM ONLY (the maintainer, 2026-09-15). All three controls can lower the recorded loss,
             and a lower loss is the Essence refund M&M p.147 forbids — so a player sees the numbers
             and cannot change them: no \`name\` (nothing submitted) and disabled, like Species.
             SR3EActor._preUpdate drops a player's write to either field as well. -->
        <div class="attr-row">
          <input class="attr-input" type="number" ${essGM ? 'name="system.attributes.essence.value"' : 'disabled'}
                 value="${attr.essence?.value ?? 6}" min="${isCyberzombie ? -12 : 0}" max="6" step="0.1"
                 style="color:var(--sr-amber)"${essGM ? '' : ' title="Essence loss is permanent (M&amp;M p.147) — only the GM corrects it."'}/>
        </div>
        <div class="attr-row" style="margin-top:2px;gap:3px;align-items:center">
          <span style="font-size:9px;color:var(--sr-muted)" title="Permanent Essence loss (M&amp;M p.147). Removing cyberware never lowers this by itself.">lost</span>
          <input class="attr-input" type="number" ${essGM ? 'name="system.attributes.essence.lost"' : 'disabled'}
                 value="${essLost ?? ''}" placeholder="${essInstalled}" min="0" max="6" step="0.1"
                 style="width:42px;font-size:10px"
                 title="${essGM ? `Blank = follow installed cyberware (${essInstalled}). Type a number to override it — that is how you undo a mistaken install.` : `Permanent Essence loss — only the GM corrects it (blank = installed cyberware, ${essInstalled}).`}"/>
          ${essLost === null || !essGM ? '' : `<a data-action="essenceRecalc" title="Clear the override and go back to following installed cyberware (${essInstalled})." style="cursor:pointer;font-size:10px;color:var(--sr-muted)">↺</a>`}
        </div>
        ${holeTotal > 0 || essGM ? `
        <!-- The Essence hole — M&M p.150's Essence Slot option (TODO 53). One pooled number: removed cyberware
             adds to it, an implant ticked Essence Slot fills it down. ⚠ It refunds nothing by existing.
             The GM edits it directly, for player error and bookkeeping only — Essence cannot be regained. -->
        <div class="attr-row" style="margin-top:2px;gap:3px;align-items:center"
             title="Essence hole (M&amp;M p.150). Removing cyberware refunds nothing (p.147), but an implant ticked 'Essence Slot' fills this first, at +${holeThreshold} surgery Threshold.">
          <span style="font-size:9px;color:var(--sr-muted)">hole</span>
          <input class="attr-input" type="number" ${essGM ? 'name="system.essenceHole"' : 'disabled'}
                 value="${holeTotal}" min="0" max="6" step="0.01" style="width:42px;font-size:10px"/>
        </div>` : ''}
      </div>

      <!-- Initiative Dice Bonus -->
      <div class="attr-block attr-special"
           title="1 base${(sys.initiativeDiceBonus??0) ? ` + manual ${sys.initiativeDiceBonus}` : ''}${(cb.initDice??0) ? ` + cyber ${cb.initDice}` : ''}${isAdept&&(ab.initDice??0) ? ` + adept ${ab.initDice}` : ''} = ${d.initiativeDice ?? 1}d6">
        <span class="attr-label">Init Dice +</span>
        <div class="attr-row">
          <input class="attr-input" type="number" name="system.initiativeDiceBonus"
                 value="${sys.initiativeDiceBonus ?? 0}" min="0" max="10" title="Manual init dice bonus"/>
          ${isAdept && (ab.initDice ?? 0) > 0 ? `<span class="attr-force-sep">+</span>
          <span class="attr-adept" title="${_named(d.attributeSources?.initiativeDice, ['adept'], 'Adept powers — Initiative dice')}">${ab.initDice}</span>` : ''}
          ${(cb.initDice ?? 0) > 0 ? `<span class="attr-force-sep">+</span>
          <span class="attr-aug" title="${_named(d.attributeSources?.initiativeDice, ['cyber', 'bio'], 'Cyberware and bioware — Initiative dice')}">${cb.initDice}</span>` : ''}
        </div>
      </div>
    </div>

    <!-- Derived Pools -->
    <div class="derived-section">
      <div class="derived-section-header">
        <h3 class="section-hdr">Derived Pools</h3>
        <button type="button" class="btn-sm" data-action="resetAllPools" title="Reset all pools to full">↺ Reset All Pools</button>
      </div>
      <div class="derived-grid">
        ${this._derivedBlock('Initiative', `${d.initiative ?? 0} + ${d.initiativeDice ?? 1}d6`,
          `<i class="fas fa-dice-d6 rollable" data-action="rollInitiative" title="Roll Initiative (Shift: physical dice)"></i>`,
          `REA (${rea}) + wound mod (${sys.woundMod ?? 0}) = ${d.initiative ?? 0} base + ${d.initiativeDice ?? 1}d6`)}
        ${this._movementBlock()}
        ${this._poolBlock('Combat Pool',
          d.availableCombatPool ?? d.combatPool ?? 0,
          d.combatPool ?? 0,
          // Everything that is NOT the manual modifier (base + Combat Sense − armour, TODO 112), so typing a
          // total stores only the modifier. ⚠ Not the displayed pool minus the modifier: a gyro halves the
          // display (SR3 p.282) — `CombatPool.modForTotal` inverts it (TODO 225).
          (d.combatPoolBreakdown ? d.combatPoolBreakdown.base + d.combatPoolBreakdown.sense - d.combatPoolBreakdown.armour
            : (d.combatPool ?? 0) - (sys.combatPoolMod ?? 0)),
          'system.combatPoolSpent', 'system.combatPoolMod',
          // TODO 213: the whole breakdown (base, Combat Sense, modifier, armour, gyro, spent) — recorded by
          // prepareDerivedData in `derived.combatPoolBreakdown`; the old line is only a fallback.
          (d.combatPoolBreakdown?.lines?.join('&#10;').replace(/"/g, '&quot;'))
            ?? (`floor((QUI ${qui} + INT ${intl} + WIL ${wil}) / 2) = ${d.combatPoolBase ?? 0}`
              + ((d.armorPoolPenalty ?? 0) > 0 ? ` − ${d.armorPoolPenalty} armour (B ${d.armorSumBallistic} / I ${d.armorSumImpact} worn vs Quickness ${qui}, SR3 p.285)` : '')),
          // Why it is lower, in view — not only on hover. `combatPoolBeforeGyro` is the pool the gyro halved.
          d.combatPoolBreakdown?.reduced
            ? `${d.combatPoolBeforeGyro != null ? `${d.combatPoolBeforeGyro} halved by gyro` : `${d.armorPoolPenalty} lost to armour`}${
                d.combatPoolBreakdown.gyroName ? ` · ${d.combatPoolBreakdown.gyroName}` : ''}`.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
            : '',
          !!d.combatPoolBreakdown?.gyro)}
        ${d.vcrRating ? this._poolBlock('Control Pool',
          d.availableControlPool ?? 0,
          d.controlPool ?? 0,
          d.controlPool ?? 0,
          'system.controlPoolSpent', null,
          'Control Pool (SR3 p.44): Reaction + 2 × VCR. Dodging, vehicle soak, gunnery and driving spend it; one test takes at most its skill dice. Refreshes each Combat Turn.') : ''}
        ${/* 🍀 Karma Pool (SR3 p.246): left / size. The left box writes `karmaPoolSpent`; the size box
            * writes `karmaPool` itself (base 0, so the "mod" IS the size). ⚠ It does NOT refresh with
            * the other pools ("does not refresh every Combat Turn") — the GM's 🍀 button does.
            * ⚠ Only for an actor that has the field: an NPC has none (TODO 83), and its boxes were
            * typeable while the data model dropped every write. */ ''}
        ${game.sr3e.SR3EActor.hasKarmaPool(this.actor) ? this._poolBlock('Karma Pool',
          d.availableKarmaPool ?? sys.karmaPool ?? 0,
          sys.karmaPool ?? 0,
          0,
          'system.karmaPoolSpent', 'system.karmaPool',   // data-field names: the pool inputs' handler writes them through actor.update
          'Left / size. Spent comes back when the GM refreshes; burned points leave the size for ever (SR3 p.246).') : ''}
        ${game.sr3e.SR3EActor.hasKarmaPool(this.actor) && (this.actor.isOwner || game.user.isGM) ? `
          <div class="sr-karma-extended" style="font-size:11px">${KarmaPool.commitments(sys).map(c => `<div>⏳ ${foundry.utils.escapeHTML(c.label || 'Extended action')} — ${c.points} Karma Pool committed (holds the refresh)
            <button type="button" class="btn-sm" data-action="completeKarmaCommitment" data-id="${c.id}">✔ Done</button></div>`).join('')}
            <button type="button" class="btn-sm" data-action="commitKarmaPool" title="Allocate Karma Pool to a long task — it does not refresh until the task is done (SR3 p.248)">⏳ Extended action…</button></div>` : ''}
        ${game.user.isGM && (sys.karmaPoolSpent ?? 0) > 0
          ? `<button type="button" class="btn-sm" data-action="refreshKarmaPool" title="Refresh the Karma Pool — the GM's call, roughly once a scene or session (SR3 p.246)">🍀 Refresh</button>`
          : ''}
        ${d.spellPool !== null && d.spellPool !== undefined
          ? this._poolBlock('Spell Pool',
              d.availableSpellPool ?? d.spellPool ?? 0,
              d.spellPool ?? 0,
              d.spellPoolBase ?? 0,
              'system.spellPoolSpent', 'system.spellPoolMod',
              `floor((INT ${intl} + WIL ${wil} + MAG ${mag}) / 3) = ${d.spellPoolBase ?? 0}`)
          : ''}
        ${d.astralPool !== null && d.astralPool !== undefined
          ? this._poolBlock('Astral Combat Pool',
              d.availableAstralPool ?? d.astralPool ?? 0,
              d.astralPool ?? 0,
              d.astralPoolBase ?? 0,
              'system.astralPoolSpent', 'system.astralPoolMod',
              `Astral Combat Pool (SR3 p.174): floor((INT ${intl} + CHA ${cha} + WIL ${wil}) / 2) = ${d.astralPoolBase ?? 0}`)
          : ''}
        ${d.initiatePool !== null && d.initiatePool !== undefined
          ? this._poolBlock('Initiate Astral Pool',
              d.availableInitiatePool ?? d.initiatePool ?? 0,
              d.initiatePool ?? 0,
              d.initiatePoolBase ?? 0,
              'system.initiatePoolSpent', 'system.initiatePoolMod',
              `Grade ${d.initiatePoolBase ?? 0} dice for tests on the astral plane — not for Magical Skill Tests; refreshes like other pools (Magic in the Shadows p.58). Not the Astral Combat Pool.`)
          : ''}
        ${(sys.spellDefensePool ?? 0) > 0 ? this._derivedBlock('Spell Defense', `<span style="color:var(--sr-accent)">${sys.spellDefensePool} dice</span>`) : ''}
        ${d.hackingPool !== null ? this._poolBlock('Hacking Pool',
          d.availableHackingPool ?? 0,
          d.hackingPool ?? 0,
          d.hackingPoolBase ?? 0,
          'system.hackingPoolSpent', null,
          `${d.hackingPoolNote ?? ''} = ${d.hackingPoolBase ?? 0}`) : ''}
        ${d.hackingPoolBlocked ? `<p style="font-size:11px;color:var(--sr-muted);margin:2px 0">${d.hackingPoolBlocked}</p>` : ''}
      </div>
    </div>

    <!-- Recoil tracking -->
    <div class="derived-section" style="margin-top:8px">
      <div class="derived-section-header">
        <h3 class="section-hdr">Recoil</h3>
        <button type="button" class="btn-sm" data-action="resetRecoil" title="Reset rounds-fired counter (start of new Combat Phase)">↺ Reset Recoil</button>
      </div>
      <div class="derived-grid">
        ${this._derivedBlock('Compensation',
          `<input type="number" class="pool-input recoil-comp" value="${sys.recoilCompensation ?? 0}" min="0" max="20" style="width:48px;text-align:center"
                  title="Cyber/body recoil compensation — stacks with weapon-mounted comp (also editable on the Cyber tab)"/>`)}
        ${this._derivedBlock('Rounds This Phase',
          `<span style="color:${(sys.roundsFiredThisPhase ?? 0) > 0 ? 'var(--sr-amber)' : 'var(--sr-muted)'}">${sys.roundsFiredThisPhase ?? 0}</span>`,
          '')}
        ${this._derivedBlock('TN Penalty',
          `<span style="color:${Math.max(0,(sys.roundsFiredThisPhase ?? 0)-(sys.recoilCompensation ?? 0)) > 0 ? 'var(--sr-red)' : 'var(--sr-muted)'}">+${Math.max(0,(sys.roundsFiredThisPhase ?? 0)-(sys.recoilCompensation ?? 0))}</span>`,
          '')}
      </div>
    </div>

    <div style="margin-top:8px;padding:4px 0;border-top:1px solid var(--sr-border);display:flex;gap:6px;flex-wrap:wrap">
      <button type="button" class="btn-sm" data-action="rollSuccessTest"
              style="background:var(--sr-surface);color:var(--sr-text);border:1px solid var(--sr-border)"
              title="Roll any number of dice against a target number — for anything the sheet has no button for. Shift-click to enter successes manually">
        🎲 Success Test
      </button>
      <button type="button" class="btn-sm" data-action="rollOpenTest"
              style="background:var(--sr-surface);color:var(--sr-text);border:1px solid var(--sr-border)"
              title="An Open Test: the highest die counts, no target number (SR3 p.40) — with a Karma Pool re-roll (p.246)">
        🎲 Open Test
      </button>
      <button type="button" class="btn-sm" data-action="rollContested"
              style="background:var(--sr-surface);color:var(--sr-text);border:1px solid var(--sr-border)">
        ⚔ Contested Roll
      </button>
      ${game.user.isGM ? `<button type="button" class="btn-sm" data-action="concealment"
              style="background:var(--sr-surface);color:var(--sr-text);border:1px solid var(--sr-border)"
              title="GM: what this character carries that can be seen, with each item's Concealability (SR3 p.45, p.231, p.270)">
        👁 Concealment
      </button>` : ''}
      <button type="button" class="btn-sm" data-action="rollResistDamage"
              style="background:var(--sr-surface);color:var(--sr-text);border:1px solid var(--sr-border)"
              title="Shift-click to enter successes manually">
        🛡 Resist Damage
      </button>
      <button type="button" class="btn-sm" data-action="toggleFullDefense"
              style="background:${sys.fullDefense ? 'var(--sr-accent)' : 'var(--sr-surface)'};color:${sys.fullDefense ? '#fff' : 'var(--sr-text)'};border:1px solid ${sys.fullDefense ? 'var(--sr-accent)' : 'var(--sr-border)'};"
              title="Commit all combat pool dice to defense for this pass — auto-applied to next dodge declaration">
        🛡 Full Defense${sys.fullDefense ? ` (${sys.fullDefensePool ?? 0})` : ''}
      </button>
    </div>
  </div>`;
}

  _derivedBlock(label, value, extra = '', tooltip = '') {
    return `<div class="derived-block"${tooltip ? ` title="${tooltip}"` : ''}>
      <span class="derived-label">${label}</span>
      <span class="derived-value">${value}</span>
      ${extra}
    </div>`;
  }

  /**
   * Render an editable current/total pool block.
   * currentVal   — available dice right now
   * totalVal     — full pool size (base + mod)
   * baseVal      — derived base before mod (used to compute mod from typed total)
   * spentField   — system field name for "spent" counter, or null if no spent tracking
   * modField     — system field name for the pool mod / bonus
   * tooltip      — hover text (Combat Pool: the breakdown, TODO 213)
   * note         — a short line shown under the pool when something has cut it (already HTML-escaped)
   */
  /** Walking / running rates, the declaration and Change Position · SR3 p.106, p.108 (TODO 373). */
  _movementBlock() {
    const actor = this.actor;
    const sys = actor.system;
    const rates = Movement.rates(sys.attributes?.quickness?.value ?? sys.attributes?.quickness?.base ?? 0, sys.metatype ?? sys.race);
    const passes = Movement.passCount(game.combat?.flags?.The2ndChumming3e?.queue);
    const perPass = passes > 1
      ? ` · per pass ${Movement.perPass(rates.walk, passes)} / ${Movement.perPass(rates.run, passes)} m`
      : '';
    const tip = `Walk ${rates.walk} m or run ${rates.run} m per Combat Turn (SR3 p.108). Walking is +1 to a test, running +4; `
      + 'Athletics (Running) as a Complex Action adds 1 Quickness per success against TN 4 for that phase (the Sprint button). '
      + 'The declaration ticks the movement rows in the attack window and clears each Combat Turn.';
    const options = Object.entries(Movement.MOVE_MODES)
      .map(([v, l]) => `<option value="${v}" ${(sys.movementMode ?? '') === v ? 'selected' : ''}>${l}</option>`).join('');
    const down = actor.statuses?.has('prone') === true;
    return `<div class="derived-block sr-movement" title="${tip}">
      <span class="derived-label">Movement</span>
      <span class="derived-value">${rates.walk} / ${rates.run} m${perPass}</span>
      <select name="system.movementMode" class="sr-movement-mode">${options}</select>
      <button type="button" class="btn-xs" data-action="changePosition"
        title="Stand up or go prone — a Simple Action (SR3 p.106). A wounded character standing up makes a Willpower (2) Test.">${down ? '🧍 Stand up' : '🔻 Go prone'}</button>
      <button type="button" class="btn-xs" data-action="sprintRun"
        title="Athletics (Running) as a Complex Action: each success against TN 4 adds 1 Quickness for that Combat Phase (SR3 p.108). Stated on a card, never applied.">🏃 Sprint</button>
      <button type="button" class="btn-xs" data-action="interceptPasser"
        title="Someone passed within a metre without attacking: a free melee attack at TN 4 against a defender taken as in Full Defense (SR3 p.108). Damage taken stops the move.">🛑 Intercept</button>
    </div>`;
  }

  _poolBlock(label, currentVal, totalVal, baseVal, spentField, modField, tooltip = '', note = '', gyro = false) {
    // TODO 218: the Karma Pool's boxes are the GM's — read-only for everyone else.
    const lock = f => (f && !GmOnlyFields.canEdit(f, game.user.isGM) ? ' readonly disabled title="Only the GM edits the Karma Pool"' : '');
    const currentInput = spentField
      ? `<input type="number" class="pool-current-input" style="width:38px"
               data-spent-field="${spentField}"
               data-pool-total="${totalVal}"
               value="${currentVal}" min="0"${lock(spentField)}/>`
      : `<span class="pool-current-static">${currentVal}</span>`;

    const totalInput = `<input type="number" class="pool-total-input" style="width:38px"
             data-mod-field="${modField}"
             data-pool-base="${baseVal}"${gyro ? ' data-pool-gyro="1"' : ''}
             value="${totalVal}" min="0"${lock(modField)}/>`;

    return `<div class="derived-block"${tooltip ? ` title="${tooltip}"` : ''}>
      <span class="derived-label">${label}</span>
      <span class="derived-value pool-value-pair">
        ${currentInput}
        <span class="pool-sep"> / </span>
        ${totalInput}
      </span>
      ${note ? `<span class="pool-note" style="font-size:10px;color:var(--sr-amber)">${note}</span>` : ''}
    </div>`;
  }

  _tabSkills(actor) {
    const allSkills = actor.items.filter(i => i.type === 'skill')
      .sort((a, b) => a.name.localeCompare(b.name));
    const skillBonusDice = actor.system.derived?.skillBonusDice ?? {};
    // Whether to render the bonus-dice column at all. Adepts always get it (an adept with
    // no Improved Ability still expects to see the column); anyone else gets it only once
    // something actually grants them skill dice — cyberware or bioware — so non-augmented
    // characters are not given a permanently empty column.
    const showBonusCol = (actor.system.magicType ?? '') === 'Adept'
      || Object.values(skillBonusDice).some(n => n > 0);

    const _isComplete = s => (s.system.category ?? '') !== '' && (s.system.skillName ?? '') !== '' && (s.system.rating ?? 0) > 0;

    const _skillType = s => {
      const cat = s.system.category ?? '';
      if (cat) return skillTypeForCategory(cat);
      return s.system.skillType ?? 'active';
    };

    const complete   = allSkills.filter(_isComplete);
    const incomplete = allSkills.filter(s => !_isComplete(s));

    const activeSkills   = complete.filter(s => _skillType(s) === 'active');
    const knowledgeSkills= complete.filter(s => _skillType(s) === 'knowledge');
    const languageSkills = complete.filter(s => _skillType(s) === 'language');

    const _skillRow = s => {
      const rating   = s.system.rating ?? 0;
      const ia       = skillBonusDice[s.name] ?? 0;
      const specs    = s.system.specialisations ?? [];
      // Normalise to a {name, level} list, falling back to the legacy singular field.
      const specList = specs.length > 0
        ? specs
        // ⚠ CHARGEN_SPEC_GAP, not a literal 2 — the constant is SR3 p.57's chargen gap and
        // is owned by ItemDataModels. This fallback covers documents not yet migrated.
        : (s.system.specialisation ? [{ name: s.system.specialisation, level: CHARGEN_SPEC_GAP }] : []);
      const forceCell = (level) => showBonusCol ? `
        <span class="item-cell">
          ${level == null && ia > 0
            ? `<span class="attr-adept" title="Bonus dice — adept Improved Ability, cyberware or bioware">${ia}</span>`
            : `<span style="color:var(--sr-dim)">—</span>`}
        </span>` : '';
      const attrLabel = s.system.linkedAttribute === 'lan' ? 'LAN' : (s.system.linkedAttribute ?? '—');
      const ratingCell = (level) => level
        ? `${rating} <span style="color:var(--sr-accent)">(${rating + level})</span>`
        : `${rating}`;
      const specCell = (sp) => `<span class="item-cell" style="white-space:normal;overflow:visible"
            title="${sp ? `${sp.name} (+${sp.level})` : ''}">${sp ? sp.name : '—'}</span>`;

      const [firstSpec, ...extraSpecs] = specList;

      const mainRow = `
        <div class="item-row" data-item-id="${s.id}">
          <span class="item-name skill-name" data-action="rollSkill" data-item-id="${s.id}"
                title="Roll ${s.name}">${s.name}</span>
          <span class="item-cell">${attrLabel}</span>
          <span class="item-cell">${ratingCell(firstSpec?.level)}</span>
          ${forceCell(null)}
          ${specCell(firstSpec)}
          ${this._itemControls(s.id, true, 'rollSkill')}
        </div>`;

      // Each additional specialisation beyond the first gets its own continuation line,
      // repeating the rating (with that spec's own dice bonus) and its name — Skill/Attr
      // are left blank so it reads as "more of the row above", not a data error.
      const extraRows = extraSpecs.map(sp => `
        <div class="item-row item-row--spec-extra" data-item-id="${s.id}">
          <span class="item-name"></span>
          <span class="item-cell"></span>
          <span class="item-cell">${ratingCell(sp.level)}</span>
          ${forceCell(sp.level)}
          ${specCell(sp)}
          <div class="item-controls"></div>
        </div>`).join('');

      return mainRow + extraRows;
    };

    const header = `<div class="list-header"><span>Skill</span><span>Attr</span><span>Rtg</span>${showBonusCol ? '<span title="Bonus dice">+D</span>' : ''}<span>Spec</span><span></span></div>`;

    const _section = (label, color, skills) => skills.length === 0 ? '' : `
      <h3 class="section-hdr" style="margin-top:1rem;color:${color}">${label}</h3>
      ${header}
      ${skills.map(_skillRow).join('')}`;

    return `<div class="tab ${this._activeTab === 'skills' ? 'active' : ''}" data-tab="skills" style="overflow-y:auto">
      ${_section('Active Skills', 'var(--sr-accent)', activeSkills)}
      ${_section('Knowledge Skills', 'var(--sr-gold)', knowledgeSkills)}
      ${_section('Language Skills', 'var(--sr-green)', languageSkills)}
      ${incomplete.length ? `
        <h3 class="section-hdr" style="margin-top:1rem;color:var(--sr-amber)">Incomplete (set category, skill name, and rating)</h3>
        ${header}
        ${incomplete.map(_skillRow).join('')}
      ` : ''}
      <div style="display:flex;gap:8px;margin-top:8px">
        <button type="button" class="btn-add" data-action="browseSkills">+ Browse Skills</button>
        <button type="button" class="btn-add" data-action="itemCreate" data-type="skill">+ Add Custom</button>
      </div>
    </div>`;
  }

  _tabWeapons(actor) {
  const _stored = i => !!i.getFlag('The2ndChumming3e', 'stored');
  const firearms    = actor.items.filter(i => i.type === 'firearm'    && !_stored(i));
  const melees      = actor.items.filter(i => i.type === 'melee'      && !_stored(i));
  const projectiles = actor.items.filter(i => i.type === 'projectile' && !_stored(i));
  const thrown      = actor.items.filter(i => i.type === 'thrown'     && !_stored(i));

  const BOW_CATS    = new Set(['Bow', 'LCB', 'MCB', 'HCB', 'SL']);
  const THROWN_CATS = new Set(['TK', 'SH', 'Imp', 'Ctrp', 'GR', 'BOL', 'THR', 'other']);
  const ARMED_CATS  = new Set(['EDG', 'CLB', 'POL', 'WHP']);
  const UNARMED_CATS = new Set(['CYB', 'UNA']);

  const armedMelee         = melees.filter(w => ARMED_CATS.has(w.system.category ?? ''));
  const unarmedCyber       = melees.filter(w => UNARMED_CATS.has(w.system.category ?? ''));
  const uncategorisedMelee = melees.filter(w => {
    const cat = w.system.category ?? '';
    return !ARMED_CATS.has(cat) && !UNARMED_CATS.has(cat);
  });

  const categorisedFirearms   = firearms.filter(w => (w.system.category ?? '') !== '');
  const uncategorisedFirearms = firearms.filter(w => (w.system.category ?? '') === '');

  const equippedMeleeId = actor.system.equippedMelee ?? '';
  const isAwakened      = (actor.system.attributes?.magic?.base ?? 0) > 0;

  const fRows = categorisedFirearms.length ? categorisedFirearms.map(w => `
    <div class="item-row" data-item-id="${w.id}">
      <span class="item-name">${w.name}${SR3EActorSheet.modsChip(w)}${SR3EActorSheet.repairChip(w)}</span>
      <span class="item-cell col-xs">${w.system.damage || '—'}</span>
      <span class="item-cell col-sm">${w.system.mode || '—'}</span>
      <span class="item-cell col-xs">${w.system.concealability ?? '—'}</span>
      <span class="item-cell col-xs">${w.system.weight ?? 0}</span>
      <span class="item-cell col-sm">${this._firearmAmmoCell(w)}</span>
      <span class="item-cell">${this._firearmLoadedCell(w)}</span>
      ${this._itemControls(w.id, true, 'rollWeapon', false, this._weaponOutOfAmmo(w), w.id)}
    </div>`).join('') : '<p class="empty-list">No firearms.</p>';

  const armedRows = armedMelee.length ? armedMelee.map(w => {
    const isEquipped  = equippedMeleeId === w.id;
    const isFocus     = w.system.isFocus     ?? false;
    const focusActive = w.system.focusActive ?? false;
    const focusTag    = isFocus ? ` <span style="color:var(--sr-accent);font-size:10px">[Focus${focusActive ? ' ✦' : ''}]</span>` : '';
    return `
    <div class="item-row ${isEquipped ? 'equipped' : ''}" data-item-id="${w.id}">
      <span class="item-name">${w.name}${SR3EActorSheet.modsChip(w)}${SR3EActorSheet.repairChip(w)}${isEquipped ? ' <span class="equipped-badge">✦ Equipped</span>' : ''}${focusTag}</span>
      <span class="item-cell col-xs">${w.system.damage || '—'}</span>
      <span class="item-cell">Reach ${w.system.reach ?? 0}</span>
      <span class="item-cell col-xs">${w.system.concealability ?? '—'}</span>
      <span class="item-cell col-xs">${w.system.weight ?? 0}</span>
      ${this._meleeControls(w.id, isEquipped, isAwakened, isFocus, focusActive, false)}
    </div>`;
  }).join('') : '<p class="empty-list">No armed melee weapons.</p>';

  const unarmedRows = unarmedCyber.length ? unarmedCyber.map(w => {
    const isEquipped  = equippedMeleeId === w.id;
    const isFocus     = w.system.isFocus     ?? false;
    const focusActive = w.system.focusActive ?? false;
    const focusTag    = isFocus ? ` <span style="color:var(--sr-accent);font-size:10px">[Focus${focusActive ? ' ✦' : ''}]</span>` : '';
    return `
    <div class="item-row ${isEquipped ? 'equipped' : ''}" data-item-id="${w.id}">
      <span class="item-name">${w.name}${SR3EActorSheet.modsChip(w)}${SR3EActorSheet.repairChip(w)}${isEquipped ? ' <span class="equipped-badge">✦ Equipped</span>' : ''}${focusTag}</span>
      <span class="item-cell col-xs">${w.system.damage || '—'}</span>
      <span class="item-cell">Reach ${w.system.reach ?? 0}</span>
      <span class="item-cell col-xs">${w.system.concealability ?? '—'}</span>
      <span class="item-cell col-xs">${w.system.weight ?? 0}</span>
      ${this._meleeControls(w.id, isEquipped, isAwakened, isFocus, focusActive, false)}
    </div>`;
  }).join('') : '';

  // WHAT ACTUALLY DEFENDS YOU — stated, not inferred (TODO 46).
  //
  // `SR3EItem._getEquippedMelee` falls through equipped item -> first CYB/UNA item ->
  // synthesised Bare Hands, and that fall-through is silent. A character carrying a pole
  // arm who never pressed Equip defends bare-handed at reach 0, and the only place that
  // surfaced was mid-combat, as a defaulting prompt nobody expected. Saying it on the
  // sheet is what makes it fixable BEFORE the fight.
  //
  // Amber specifically when armed melee weapons are owned but none is equipped, because
  // that combination is almost always an oversight rather than a choice — a character
  // with no melee weapons at all defending bare-handed is simply correct.
  const _equippedMeleeItem = equippedMeleeId ? actor.items.get(equippedMeleeId) : null;
  const _cyberFallback     = !_equippedMeleeItem
    ? unarmedCyber.find(w => w.system.category === 'CYB' || w.system.category === 'UNA')
    : null;
  const _defendsWith = _equippedMeleeItem ?? _cyberFallback ?? null;
  const _fallingBack = !_defendsWith && armedMelee.length > 0;

  const defenceLine = `
    <div style="margin:4px 6px 8px;font-size:11px;line-height:1.35;color:${
      _fallingBack ? 'var(--sr-amber)' : 'var(--sr-muted)'}">
      ${_fallingBack ? '⚠ ' : ''}Defends with:
      <strong>${_defendsWith ? _defendsWith.name : 'Bare Hands'}</strong>
      ${_defendsWith
        ? `(Reach ${_defendsWith.system.reach ?? 0})`
        : `(Reach 0, ${actor.system.attributes?.strength?.value ?? 1}M Stun)`}
      ${_fallingBack
        ? ` — nothing is equipped, so ${armedMelee.length === 1 ? 'your weapon is' : 'your weapons are'} not being used. Press <em>Equip</em>.`
        : ''}
    </div>`;

  // Implants that are weapons but have no weapon entry yet (TODO 151) — fitted before the fix, or with
  // no GM online to make it. Offered, not made: the owner presses Add.
  const unarmedImplants = CyberWeapons.missing([...actor.items]);
  // A built-in (TODO 276) has no item of its own: its id is "<limb id>.<mod id>", so the row carries no data-item-id.
  const implantOffer = unarmedImplants.length ? unarmedImplants.map(c => `
    <div class="item-row"${c.builtIn ? '' : ` data-item-id="${c.id}"`} style="color:var(--sr-amber)">
      <span class="item-name">⚠ ${c.name} <span style="font-size:10px">(${c.builtIn ? `built into ${foundry.utils.escapeHTML(c.hostName ?? '')}` : 'implant'} — no weapon entry yet)</span></span>
      <span class="item-cell col-xs">${CyberWeapons.damage(c.system.description) ?? '—'}</span>
      <div class="item-controls"><button type="button" class="btn-add" data-action="armImplant" data-item-id="${c.id}"
        title="Add this implant's weapon, so it can attack">+ Add weapon</button></div>
    </div>`).join('') : '';

  // Built-in unarmed attack — always available, not a real item (uses STR / Unarmed Combat).
  const _unarmedStr = actor.system.attributes?.strength?.value ?? actor.system.attributes?.strength?.base ?? 1;
  const _spiritHit = SpiritAttack.of(actor);   // a spirit's own attack line, rolled with Reaction (SR3 p.265)
  const _spiritDmg = _spiritHit?.damage ? _spiritHit.damage.replace(/^\(STR([+-]\d+)?\)/, (_m, x) => `${_unarmedStr + Number(x ?? 0)}`) : null;
  const unarmedBuiltinRow = `
    <div class="item-row">
      <span class="item-name">${_spiritDmg ? 'Natural attack' : 'Unarmed Combat'} <span style="font-size:10px;color:var(--sr-dim)">(${_spiritHit?.powersOnly ? 'the book gives it powers only' : 'built-in'})</span></span>
      <span class="item-cell col-xs" title="${_spiritDmg ? 'Printed attack, SR3 p.265' : '(STR)M Stun'}">${_spiritDmg ?? `${_unarmedStr}M Stun`}</span>
      <span class="item-cell">Reach ${_spiritHit?.reach ?? 0}</span>
      <span class="item-cell col-xs">—</span>
      <span class="item-cell col-xs">—</span>
      <div class="item-controls"><i class="fas fa-dice-d6 rollable" data-action="rollUnarmed" title="${_spiritHit ? 'Physical attack (Reaction)' : 'Unarmed attack (Strength)'}"></i></div>
    </div>`;

  const trackOnProj = game.settings.get('The2ndChumming3e', 'trackAmmo');
  const _projRow = w => {
    const usesNocked = trackOnProj && (w._usesNockedAmmo?.() ?? false);
    const out        = usesNocked ? this._weaponOutOfAmmo(w) : false;
    return `
    <div class="item-row" data-item-id="${w.id}">
      <span class="item-name">${w.name}</span>
      <span class="item-cell col-xs">${w.system.damage || '—'}</span>
      <span class="item-cell">${w.system.strMin || '—'}</span>
      <span class="item-cell col-xs">${w.system.concealability ?? '—'}</span>
      <span class="item-cell col-xs">${w.system.weight ?? 0}</span>
      ${trackOnProj ? `<span class="item-cell">${this._bowNockedCell(w)}</span>` : ''}
      ${this._itemControls(w.id, true, 'rollWeapon', false, out, usesNocked ? w.id : null)}
    </div>`;
  };

  // Thrown weapons are consumed on use — show quantity and disable when empty (tracking on).
  const _thrownRow = w => {
    const trackOn = game.settings.get('The2ndChumming3e', 'trackAmmo');
    const qty     = w.system.quantity ?? 0;
    const out     = trackOn && qty <= 0;
    const qtyCol  = out ? 'var(--sr-red)' : (trackOn && qty <= 2 ? 'var(--sr-amber)' : 'var(--sr-muted)');
    return `
    <div class="item-row" data-item-id="${w.id}">
      <span class="item-name">${w.name}</span>
      <span class="item-cell col-xs">${w.system.damage || '—'}</span>
      <span class="item-cell">${w.system.strMin || '—'}</span>
      <span class="item-cell col-xs">${w.system.concealability ?? '—'}</span>
      <span class="item-cell" style="color:${qtyCol}">${trackOn ? `×${qty}` : '—'}</span>
      ${this._itemControls(w.id, true, 'rollWeapon', false, out)}
    </div>`;
  };

  const isBow        = i => BOW_CATS.has(i.system.category ?? '') || ThrownWeapons.isSling(i);   // TODO 363
  const bows         = projectiles.filter(isBow);
  const legacyThrown = projectiles.filter(i => !isBow(i) && THROWN_CATS.has(i.system.category ?? ''));
  const uncatProj    = projectiles.filter(i => {
    const cat = i.system.category ?? '';
    return !isBow(i) && !THROWN_CATS.has(cat) && cat !== '';
  });
  const allThrown  = [...thrown, ...legacyThrown];

  const bowRows    = bows.length     ? bows.map(_projRow).join('')     : '<p class="empty-list">No bows or crossbows.</p>';
  const thrownRows = allThrown.length ? allThrown.map(_thrownRow).join('') : '<p class="empty-list">No thrown weapons.</p>';

  const uncatMeleeHtml = uncategorisedMelee.length ? `
    <h3 class="section-hdr" style="margin-top:0.75rem;color:var(--sr-amber)">Uncategorised Melee (set category in item sheet)</h3>
    <div class="list-header"><span>Name</span><span class="col-xs" title="Damage">Dam.</span><span>Reach/Mode</span><span class="col-xs" title="Concealability">Con.</span><span class="col-xs" title="Weight (kg)">KG</span><span></span></div>
    ${uncategorisedMelee.map(w => {
      const isEquipped  = equippedMeleeId === w.id;
      const isFocus     = w.system.isFocus     ?? false;
      const focusActive = w.system.focusActive ?? false;
      return `
      <div class="item-row" data-item-id="${w.id}">
        <span class="item-name">${w.name}</span>
        <span class="item-cell col-xs">${w.system.damage || '—'}</span>
        <span class="item-cell">Reach ${w.system.reach ?? 0}</span>
        <span class="item-cell col-xs">${w.system.concealability ?? '—'}</span>
        <span class="item-cell col-xs">${w.system.weight ?? 0}</span>
        ${this._meleeControls(w.id, isEquipped, isAwakened, isFocus, focusActive, false)}
      </div>`;
    }).join('')}` : '';

  const uncatFirearmsHtml = uncategorisedFirearms.length ? `
    <h3 class="section-hdr" style="margin-top:0.75rem;color:var(--sr-amber)">Uncategorised Firearms (set category in item sheet)</h3>
    <div class="list-header"><span>Name</span><span class="col-xs" title="Damage">Dam.</span><span class="col-sm">Mode</span><span class="col-xs" title="Concealability">Con.</span><span class="col-xs" title="Weight (kg)">KG</span><span class="col-sm">Ammo</span><span>Loaded Ammo</span><span></span></div>
    ${uncategorisedFirearms.map(w => `
      <div class="item-row" data-item-id="${w.id}">
        <span class="item-name">${w.name}</span>
        <span class="item-cell col-xs">${w.system.damage || '—'}</span>
        <span class="item-cell col-sm">${w.system.mode || '—'}</span>
        <span class="item-cell col-xs">${w.system.concealability ?? '—'}</span>
        <span class="item-cell col-xs">${w.system.weight ?? 0}</span>
        <span class="item-cell col-sm">${this._firearmAmmoCell(w)}</span>
        <span class="item-cell">${this._firearmLoadedCell(w)}</span>
        ${this._itemControls(w.id, true, 'rollWeapon', false, this._weaponOutOfAmmo(w), w.id)}
      </div>`).join('')}` : '';

  const _dragHdr = label => `<span class="wep-drag-grip" title="Drag to reorder">&#8942;&#8942;</span>${label}`;

  const sections = {
    'firearms': `
      <div class="weapon-section" data-section="firearms">
        <h3 class="section-hdr wep-section-hdr" draggable="true">${_dragHdr('Firearms')}</h3>
        <div class="list-header"><span>Name</span><span class="col-xs" title="Damage">Dam.</span><span class="col-sm">Mode</span><span class="col-xs" title="Concealability">Con.</span><span class="col-xs" title="Weight (kg)">KG</span><span class="col-sm">Ammo</span><span>Loaded Ammo</span><span></span></div>
        ${fRows}
        ${uncatFirearmsHtml}
        <button type="button" class="btn-add" data-action="itemCreate" data-type="firearm">+ Add Firearm</button>
      </div>`,
    'melee-armed': `
      <div class="weapon-section" data-section="melee-armed">
        <h3 class="section-hdr wep-section-hdr" draggable="true">${_dragHdr('Melee')} <span style="font-size:11px;font-weight:normal;color:var(--sr-muted)">(Edged / Clubs / Polearms / Whips)</span></h3>
        <div class="skill-note"><i class="fas fa-fist-raised"></i> Uses Armed Combat skills (Strength)</div>
        ${defenceLine}
        <div class="list-header"><span>Name</span><span class="col-xs" title="Damage">Dam.</span><span>Reach</span><span class="col-xs" title="Concealability">Con.</span><span class="col-xs" title="Weight (kg)">KG</span><span></span></div>
        ${armedRows}
        ${uncatMeleeHtml}
        <button type="button" class="btn-add" data-action="itemCreate" data-type="melee">+ Add Armed Melee</button>
      </div>`,
    'thrown': `
      <div class="weapon-section" data-section="thrown">
        <h3 class="section-hdr wep-section-hdr" draggable="true">${_dragHdr('Thrown Weapons')}</h3>
        <div class="list-header"><span>Name</span><span class="col-xs" title="Damage">Dam.</span><span>Str Min</span><span class="col-xs" title="Concealability">Con.</span><span>Qty</span><span></span></div>
        ${thrownRows}
        <button type="button" class="btn-add" data-action="itemCreate" data-type="thrown">+ Add Thrown Weapon</button>
      </div>`,
    'projectile': `
      <div class="weapon-section" data-section="projectile">
        <h3 class="section-hdr wep-section-hdr" draggable="true">${_dragHdr('Projectiles')} <span style="font-size:11px;font-weight:normal;color:var(--sr-muted)">(Bows &amp; Crossbows)</span></h3>
        <div class="list-header"><span>Name</span><span class="col-xs" title="Damage">Dam.</span><span>Str Min</span><span class="col-xs" title="Concealability">Con.</span><span class="col-xs" title="Weight (kg)">KG</span>${trackOnProj ? '<span title="Nocked arrow/bolt">Nocked</span>' : ''}<span></span></div>
        ${bowRows}
        ${uncatProj.length ? `
          <h3 class="section-hdr" style="margin-top:0.5rem;color:var(--sr-amber)">Uncategorised Projectiles</h3>
          ${uncatProj.map(_projRow).join('')}
        ` : ''}
        <button type="button" class="btn-add" data-action="itemCreate" data-type="projectile">+ Add Bow / Crossbow</button>
      </div>`,
    'cyber-unarmed': `
      <div class="weapon-section" data-section="cyber-unarmed">
        <h3 class="section-hdr wep-section-hdr" draggable="true">${_dragHdr('Cyber &amp; Unarmed')}</h3>
        <div class="skill-note"><i class="fas fa-hand-rock"></i> Uses Unarmed Combat skill (Strength)</div>
        <div class="list-header"><span>Name</span><span class="col-xs" title="Damage">Dam.</span><span>Reach</span><span class="col-xs" title="Concealability">Con.</span><span class="col-xs" title="Weight (kg)">KG</span><span></span></div>
        ${unarmedBuiltinRow}
        ${unarmedRows}
        ${implantOffer}
        <button type="button" class="btn-add" data-action="itemCreate" data-type="melee">+ Add Unarmed/Cyber</button>
      </div>`,
  };

  const DEFAULT_ORDER = ['firearms', 'melee-armed', 'thrown', 'projectile', 'cyber-unarmed'];
  let order = DEFAULT_ORDER;
  try {
    const stored = localStorage.getItem(`sr3e-weapons-order-${actor.id}`);
    if (stored) order = JSON.parse(stored);
  } catch { /* ignore */ }
  const fullOrder = [...order.filter(id => sections[id]), ...DEFAULT_ORDER.filter(id => !order.includes(id))];

  return `<div class="tab ${this._activeTab === 'weapons' ? 'active' : ''}" data-tab="weapons" style="overflow-y:auto">
    ${this._handsLine(actor)}
    ${fullOrder.map(id => sections[id]).join('')}
  </div>`;
}

  _tabArmor(actor, sys) {
    const armors = actor.items.filter(i => i.type === 'armor' && !i.getFlag('The2ndChumming3e', 'stored'));

    if (sys.equippedArmor && !actor.items.get(sys.equippedArmor)) {
      sys.equippedArmor = "";
      actor.update({ "system.equippedArmor": "" });
    }

    /* Everything worn, combined by SR3 p.285 (TODO 112): the best piece + half the next per
     * type, helmets and shields added in full. One source — `armorRatings` — so this card and
     * the soak card cannot disagree. */
    const SA      = game.sr3e.SR3EActor;
    const wornIds = new Set(SA.wornArmorItems(actor).map(i => i.id));
    const worn    = SA.armorRatings(actor).worn;
    const d       = sys.derived ?? {};
    const roleTag = p => p.role === 'accessory' ? ' <span style="color:var(--sr-muted);font-size:10px">(added in full)</span>' : '';
    const burden  = [
      (d.armorPoolPenalty ?? 0) > 0 ? `Combat Pool −${d.armorPoolPenalty}` : '',
      (d.armorQuicknessTN ?? 0) > 0 ? `Quickness tests +${d.armorQuicknessTN} TN (layered)` : '',
    ].filter(Boolean).join(' · ');
    // Armour mods (TODO 276): what is wrong with what is worn together, and what the worn mods protect against.
    const wornItems  = SA.wornArmorItems(actor);
    const wornWarn   = [...ArmorMods.wornWarnings(wornItems, i => SA.isArmorAccessory(i)), ...ArmorOutfits.warnings(wornItems)];
    const protection = ArmorMods.protections(wornItems)
      .map(p => `${p.short} ${p.target === 'thermalMasking' ? '+' : '−'}${p.value}`).join(' · ');
    const hardTag    = wornItems.some(i => ArmorMods.hardened(i)) ? ' <span style="color:var(--sr-gold);font-size:10px">(hardened — CC p.51)</span>' : '';

    const activeArmorDisplay = worn.pieces.length ? `
      <div class="active-armor-section">
        <div class="active-armor-header">
          <i class="fas fa-shield-alt"></i> Currently Worn${worn.pieces.filter(p => p.role === 'layer').length >= 2 ? ' — layered (SR3 p.285)' : ''}${hardTag}
        </div>
        <div class="active-armor-card" title="${worn.pieces.length > 1 ? 'Best piece + half the next best, per type; helmets and shields add in full (not layering). Worn totals ' + d.armorSumBallistic + 'B / ' + d.armorSumImpact + 'I count against Quickness.' : ''}">
          <span class="active-armor-name">${worn.pieces.map(p => `${p.name} ${p.ballistic}/${p.impact}${roleTag(p)}`).join('<br>')}</span>
          <div class="active-armor-stats">
            <span class="armor-badge ballistic">B: ${worn.ballistic}</span>
            <span class="armor-badge impact">I: ${worn.impact}</span>
          </div>
        </div>
        ${burden ? `<div class="armor-burden-note" style="font-size:11px;color:var(--sr-amber);margin:2px 0 6px">⚠ ${burden}</div>` : ''}
        ${protection ? `<div class="armor-burden-note" style="font-size:11px;color:var(--sr-muted);margin:2px 0 6px" title="Power reductions from armour mods, cumulative with the armour (CC pp.52-53) — the GM applies them to the right kind of attack">Protects: ${protection}</div>` : ''}
        ${wornWarn.map(w => `<p class="sr-mod-warn">⚠ ${foundry.utils.escapeHTML(w)}</p>`).join('')}
      </div>
    ` : `
      <div class="active-armor-section" style="opacity: 0.7;">
        <div class="active-armor-header">
          <i class="fas fa-shield"></i> No Armor Equipped
        </div>
        <div class="active-armor-card">
          <span class="active-armor-name">Unarmored</span>
          <div class="active-armor-stats">
            <span class="armor-badge ballistic">B: 0</span>
            <span class="armor-badge impact">I: 0</span>
          </div>
        </div>
      </div>
    `;

    const aRows = armors.length ? armors.map(a => {
      const isEquipped = wornIds.has(a.id);
      return `
        <div class="item-row ${isEquipped ? 'equipped' : ''}" data-item-id="${a.id}">
          <span class="item-name">${a.name}${SR3EActorSheet.modsChip(a)}${ArmorMods.hardened(a) ? ' <span style="color:var(--sr-gold);font-size:10px" title="Hardened armour (CC p.51)">H</span>' : ''}</span>
          <span class="item-cell col-narrow">${ArmorMods.ratings(a).ballistic}B / ${ArmorMods.ratings(a).impact}I</span>
          <span class="item-cell col-xs">${ArmorMods.concealability(a).value ?? a.system.concealability ?? '—'}</span>
          <span class="item-cell col-xs">${ArmorMods.weight(a, actor.system?.attributes?.body?.value ?? 0)}</span>
          <div class="item-controls">
            <i class="fas fa-home" data-action="toggleStored" data-item-id="${a.id}"
               style="color:var(--sr-dim)" title="Put in storage"></i>
            ${isEquipped ?
              `<i class="fas fa-shield-alt" style="color: var(--sr-accent);" title="Take off" data-action="equipArmor" data-item-id="${a.id}"></i>` :
              `<i class="fas fa-shield" title="Wear — several pieces may be worn at once (SR3 p.285)" data-action="equipArmor" data-item-id="${a.id}"></i>`
            }
            <i class="fas fa-edit" data-action="itemEdit" data-item-id="${a.id}" title="Edit"></i>
            <i class="fas fa-trash" data-action="itemDelete" data-item-id="${a.id}" title="Delete"></i>
          </div>
        </div>
      `;
    }).join('') : '<p class="empty-list">No armor. Add some below.</p>';

    // Implant armour (TODO 75) — cumulative with what is worn, and added by the soak card, so
    // it is shown here rather than appearing on a card from nowhere.
    const ar = game.sr3e.SR3EActor.armorRatings(actor);
    const implantArmorDisplay = ar.implants.sources.length ? `
      <div class="active-armor-section">
        <div class="active-armor-header">
          <i class="fas fa-microchip"></i> Implant Armour — cumulative with worn armour
        </div>
        <div class="active-armor-card">
          <span class="active-armor-name" style="font-size:11px">${ar.implants.sources.map(src => src.name).join(', ')}</span>
          <div class="active-armor-stats">
            <span class="armor-badge ballistic">+B: ${ar.implants.ballistic}</span>
            <span class="armor-badge impact">+I: ${ar.implants.impact}</span>
          </div>
        </div>
        <div style="font-size:11px;color:var(--sr-muted);margin:2px 0 6px">
          Total for damage resistance: <strong>B ${ar.ballistic} / I ${ar.impact}</strong>
        </div>
      </div>` : '';

    return `<div class="tab ${this._activeTab === 'armor' ? 'active' : ''}" data-tab="armor" style="overflow-y:auto">
      ${activeArmorDisplay}
      ${implantArmorDisplay}
      <div class="list-header"><span>Name</span><span class="col-narrow">B / I</span><span class="col-xs" title="Concealability">Con.</span><span class="col-xs" title="Weight (kg)">KG</span><span></span></div>
      ${aRows}
      <button type="button" class="btn-add" data-action="itemCreate" data-type="armor">+ Add Armor</button>
    </div>`;
  }

  _tabProjectiles(actor) {
    const projectiles = actor.items.filter(i => i.type === 'projectile');

    const BOW_CATS    = new Set(['Bow', 'LCB', 'MCB', 'HCB', 'SL']);
    const THROWN_CATS = new Set(['TK', 'SH', 'Imp', 'Ctrp', 'GR', 'BOL', 'THR', 'other']);

    const isBow  = i => BOW_CATS.has(i.system.category ?? '') || ThrownWeapons.isSling(i);   // TODO 363
    const bows   = projectiles.filter(isBow);
    const thrown = projectiles.filter(i => !isBow(i) && THROWN_CATS.has(i.system.category ?? ''));
    const uncategorised = projectiles.filter(i => !isBow(i) && !THROWN_CATS.has(i.system.category ?? ''));

    const _row = w => `
      <div class="item-row" data-item-id="${w.id}">
        <span class="item-name">${w.name}</span>
        <span class="item-cell col-xs">${w.system.damage || '—'}</span>
        <span class="item-cell">${w.system.strMin || '—'}</span>
        <span class="item-cell col-xs">${w.system.concealability ?? '—'}</span>
        ${this._itemControls(w.id, true)}
      </div>`;

    const bowRows          = bows.length          ? bows.map(_row).join('')          : '<p class="empty-list">No bows or crossbows.</p>';
    const thrownRows       = thrown.length         ? thrown.map(_row).join('')        : '<p class="empty-list">No thrown weapons.</p>';
    const uncategorisedRows = uncategorised.length ? uncategorised.map(_row).join('') : '';

    return `<div class="tab ${this._activeTab === 'projectiles' ? 'active' : ''}" data-tab="projectiles">
      <h3 class="section-hdr">Bows & Crossbows (Projectile Weapons)</h3>
      <div class="list-header"><span>Name</span><span class="col-xs" title="Damage">Dam.</span><span>Str Min</span><span class="col-xs" title="Concealability">Con.</span><span></span></div>
      ${bowRows}
      <button type="button" class="btn-add" data-action="itemCreate" data-type="projectile">+ Add Bow / Crossbow</button>

      <h3 class="section-hdr" style="margin-top:1rem">Thrown Weapons (Throwing Weapons)</h3>
      <div class="list-header"><span>Name</span><span class="col-xs" title="Damage">Dam.</span><span>Str Min</span><span class="col-xs" title="Concealability">Con.</span><span></span></div>
      ${thrownRows}
      <button type="button" class="btn-add" data-action="itemCreate" data-type="projectile">+ Add Thrown Weapon</button>

      ${uncategorised.length ? `
        <h3 class="section-hdr" style="margin-top:1rem;color:var(--sr-amber)">Uncategorised (set category in item sheet)</h3>
        <div class="list-header"><span>Name</span><span class="col-xs" title="Damage">Dam.</span><span>Str Min</span><span class="col-xs" title="Concealability">Con.</span><span></span></div>
        ${uncategorisedRows}
      ` : ''}
    </div>`;
  }

  /**
   * Stockpile-total cell for a gear/ammo-tab row. Ammo items are a reservoir, not a
   * magazine — they are never reloaded here; weapons draw from them.
   */
  _ammoStockCell(a) {
    // Loose rounds show a number; a stock of clips / speed-loaders shows "6 reloads" (TODO 114).
    const stock   = AmmoStock.stock(a.system);
    const trackOn = game.settings.get('The2ndChumming3e', 'trackAmmo');
    const color   = (trackOn && stock.count === 0) ? 'var(--sr-red)' : 'var(--sr-text)';
    const text    = stock.unit === 'reloads' ? AmmoStock.describe(a.system) : String(stock.count);
    const title   = stock.unit === 'reloads'
      ? `Pre-filled reloads — each reload uses one${stock.perReload ? ` and loads ${stock.perReload} rounds` : ' and fills the magazine'}`
      : 'Loose rounds — a reload takes a magazine-full';
    return `<span style="color:${color}" title="${title}">${text}</span>`;
  }

  /** "Ammo" column for a firearm row — the capacity string (e.g. "60(c)"). */
  _firearmAmmoCell(w) {
    return w.system.ammunition || '—';
  }

  /** "Loaded Ammo" column for a firearm row — reload icon + loaded type/count. */
  _firearmLoadedCell(w) {
    const trackOn  = game.settings.get('The2ndChumming3e', 'trackAmmo');
    const type     = w.system.loadedAmmoType ?? 'regular';
    const label    = SR3E.ammoTypes[type]?.label ?? 'Regular';
    const magSize  = game.sr3e.SR3EItem._parseMagazineSize(w.system.ammunition ?? '');
    const loaded   = w.system.loadedRounds ?? 0;
    const countTxt = trackOn && magSize > 0 ? ` ${loaded}/${magSize}` : '';
    const color    = (trackOn && magSize > 0 && loaded === 0) ? 'var(--sr-red)'
                   : (trackOn && magSize > 0 && loaded <= magSize / 4) ? 'var(--sr-amber)'
                   : 'var(--sr-muted)';
    return `<span style="color:${color}">${label}${countTxt}</span>`;
  }

  _tabAmmo(actor) {
    const ammo     = actor.items.filter(i => i.type === 'ammunition');
    const ammoRows = ammo.length ? ammo.map(a => {
      const typeLabel = SR3E.ammoTypes[a.system.ammoType ?? 'regular']?.label ?? 'Regular';
      const load      = AmmoStock.loadLabel(a.system, SR3E.ammoLoadMechanisms);   // loose rounds are not clips (TODO 133)
      return `
      <div class="item-row" data-item-id="${a.id}">
        <span class="item-name">${a.name}</span>
        <span class="item-cell">${typeLabel}</span>
        <span class="item-cell" title="${load.title}">${load.code}</span>
        <span class="item-cell">${this._ammoStockCell(a)}</span>
        ${this._itemControls(a.id, false)}
      </div>`;
    }).join('') : '<p class="empty-list">No ammunition.</p>';

    return `<div class="tab ${this._activeTab === 'ammo' ? 'active' : ''}" data-tab="ammo">
      <h3 class="section-hdr">Ammunition</h3>
      <div class="list-header"><span>Name</span><span>Type</span><span>Load</span><span>Stock</span><span></span></div>
      ${ammoRows}
      <button type="button" class="btn-add" data-action="itemCreate" data-type="ammunition">+ Add Ammunition</button>
    </div>`;
  }

  _tabCyber(actor, sys) {
    const activeVCRId = sys.activeVCRItemId ?? '';
    const cyberware   = actor.items.filter(i => i.type === 'cyberware' && !i.getFlag('The2ndChumming3e', 'stored'))
      .sort((a, b) => a.name.localeCompare(b.name));
    const bioware     = actor.items.filter(i => i.type === 'bioware'   && !i.getFlag('The2ndChumming3e', 'stored'))
      .sort((a, b) => a.name.localeCompare(b.name));

    /* ⚠ Declared BEFORE cwRows, which evaluates its map immediately. Declaring it
     * after — beside the bioware rows that also use it — is a temporal-dead-zone
     * ReferenceError for any actor that owns cyberware, and silent for one that does
     * not, which is exactly the shape that survives a smoke test. */
    // Triggered cyber/bioware (TODO 30) — Adrenal Pump runs on a rolled duration, Pain Editor
    // is a toggle. Both need a control, because neither has any effect until switched on.
    const _trig = new Map((actor.system.derived?.triggeredAugmentations ?? []).map(a => [a.id, a]));
    const _trigBtn = id => {
      const a = _trig.get(id);
      if (!a) return '';
      const on = a.active;
      const lbl = a.kind === 'toggle'
        ? (on ? 'Engaged' : 'Engage')
        : (on ? `${a.turns}T` : 'Trigger');
      return `<button type="button" class="sr-aug-btn${on ? ' sr-aug-on' : ''}"
                data-action="toggleAugmentation" data-item-id="${id}"
                title="${a.kind === 'toggle' ? 'Engage / disengage' : 'Trigger — duration is rolled'}"
                >${on ? '⚡' : '○'} ${lbl}</button>`;
    };

    const cwRows = cyberware.length ? cyberware.map(c => {
      const rating = itemRating(c);   // the packs keep most ratings in the name: "Wired Reflexes [2]"
      return `
        <div class="item-row" data-item-id="${c.id}" data-cyber-item-id="${c.id}">
          <span class="item-name">${c.name}${SR3EActorSheet.markChip(c)}${SR3EActorSheet.modsChip(c)}</span>
          <span class="item-cell">${c.system.grade ?? '—'}</span>
          <span class="item-cell">${c.system.essenceCost ?? 0}</span>
          <span class="item-cell">${rating}</span>
          ${this._stressCell(c)}
          ${_trigBtn(c.id)}
          <a data-action="cyberRemove" data-item-id="${c.id}" style="cursor:pointer"
             title="Remove by surgery: 1D6÷2 permanent Stress, and the implant goes to the stash as salvage (M&M p.147)">🔧</a>
          ${this._itemControls(c.id, false, 'rollWeapon', false)}
        </div>`;
    }).join('') : '<p class="empty-list">No cyberware.</p>';
    // Separately bought smartlink parts of different grades · M&M p.45 (TODO 374). Built into a limb they need not match.
    const partsWarn = mismatchedParts([...actor.items]);


    const bwRows = bioware.length ? bioware.map(b => `
      <div class="item-row" data-item-id="${b.id}">
        <span class="item-name">${b.name}</span>
        ${_trigBtn(b.id)}
        <span class="item-cell">${b.system.grade ?? '—'}</span>
        <span class="item-cell">${b.system.bioIndex ?? 0}</span>
        <span class="item-cell">${itemRating(b)}</span>
        ${this._stressCell(b)}
        ${this._itemControls(b.id, false, 'rollWeapon', false)}
      </div>`).join('') : '<p class="empty-list">No bioware.</p>';

    const vcrRating  = sys.derived?.vcrRating  ?? 0;
    const totalBio   = sys.derived?.totalBioIndex   ?? 0;
    const bioCap     = sys.derived?.bioIndexCapacity ?? 0;
    const bioOver    = sys.derived?.bioIndexOver     ?? false;
    const magicSupp  = sys.derived?.magicSuppressed  ?? false;
    const effMagic   = sys.derived?.effectiveMagic   ?? 0;
    const magicBase  = actor.system.attributes?.magic?.base ?? 0;

    const activeVCRItem = activeVCRId ? actor.items.get(activeVCRId) : null;
    const vcrSlot = activeVCRItem
      ? `<div class="sr-vcr-slot sr-vcr-slot--filled" data-vcr-drop>
           <span class="sr-vcr-slot-label">⚡ VCR</span>
           <span class="sr-vcr-slot-name">${activeVCRItem.name}</span>
           <span class="sr-vcr-slot-rating">Rating ${vcrLevel(activeVCRItem)}</span>
           <button type="button" class="sr-vcr-slot-clear" data-action="clearVCR" title="Remove VCR">✕</button>
         </div>`
      : `<div class="sr-vcr-slot" data-vcr-drop>
           <span class="sr-vcr-slot-label">⚡ VCR</span>
           <span class="sr-vcr-slot-placeholder">Drag a cyberware item here to set as active VCR</span>
         </div>`;

    const bioAlert = bioOver ? `
      <div class="sr-alert sr-alert--danger" style="margin-top:6px">
        ⚠ Bio Index ${totalBio} exceeds capacity ${bioCap} — character is taking damage
      </div>` : '';

    const magicAlert = magicSupp ? `
      <div class="sr-alert sr-alert--warn" style="margin-top:4px">
        ⚠ Magic suppressed by bioware — effective Magic ${Math.floor(effMagic)} (base ${magicBase})
      </div>` : '';

    const bioSummary = bioware.length ? `
      <div style="display:flex;align-items:center;gap:8px;margin:6px 0 2px;font-size:11px;color:var(--sr-muted)">
        <span>Bio Index:</span>
        <span style="color:${bioOver ? 'var(--sr-red)' : 'var(--sr-text)'};font-weight:600">${totalBio}</span>
        <span>/</span>
        <span>${bioCap}</span>
      </div>
      ${bioAlert}
      ${magicAlert}` : '';

    /* Move-by-wire forbids other Reaction/Initiative enhancement · M&M p.60 (TODO 4).
     * Reported, never enforced — see `SR3E.reactionExclusive` for why this one warns where
     * `reflexBonus` picks a winner. */
    const rxc = sys.derived?.reactionExclusiveConflict ?? null;
    const rxcAlert = rxc ? `
      <div class="sr-alert sr-alert--warn" style="margin-bottom:8px">
        ⚠ <strong>${rxc.exclusive.join(', ')}</strong> is not compatible with any other Reaction-
        or Initiative-enhancing cyber- or bioware (M&amp;M p.60), but this character also has
        <strong>${rxc.others.join(', ')}</strong>. Both are still applied — remove one, or let it
        stand as a houserule.
      </div>` : '';

    return `<div class="tab ${this._activeTab === 'cyber' ? 'active' : ''}" data-tab="cyber" style="overflow-y:auto">
      ${rxcAlert}
      ${vcrSlot}
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;padding:6px 8px;background:var(--sr-surface);border:1px solid var(--sr-border);border-radius:var(--r)">
        <span class="field-label" style="margin:0">Recoil Compensation</span>
        <input type="number" name="system.recoilCompensation" value="${sys.recoilCompensation ?? 0}" min="0" max="20" class="pool-input recoil-comp" style="width:50px"
               title="Recoil compensation from cyberware, bioware, shock pads etc. (weapon-mounted comp is set on the weapon)"/>
        <span style="font-size:11px;color:var(--sr-muted)">from cyber/bio sources — stacks with weapon-mounted compensation</span>
      </div>
      ${this._tlexLine(actor)}
      ${this._cyberzombieLine(actor)}
      <h3 class="section-hdr">Cyberware</h3>
      ${game.user.isGM ? `<button type="button" class="btn-add" data-action="applyStress"
        title="Apply Stress to an implant or an Attribute — a wound effect is 1D6 ÷ 2 and a Stress Test (M&amp;M pp.124-131)."
        style="margin-bottom:4px">⚙ Apply Stress…</button>
      <button type="button" class="btn-add" data-action="woundEffects"
        title="Roll wound effects for a wound this character just took — the Wound Effect Table, then which Essence slot it hits (M&amp;M pp.126-129)."
        style="margin-bottom:4px">🎲 Wound effects…</button>` : ''}
      <div class="list-header"><span>Name</span><span>Grade</span><span>Essence</span><span>Rating</span><span title="Stress Points · M&amp;M p.124">Stress</span><span></span></div>
      ${partsWarn ? `<p class="sr-grade-warn" style="font-size:11px;color:var(--sr-amber)">⚠ ${partsWarn}</p>` : ''}
      ${cwRows}
      <button type="button" class="btn-add" data-action="itemCreate" data-type="cyberware">+ Cyberware</button>
      <h3 class="section-hdr" style="margin-top:1rem">Bioware</h3>
      <div class="list-header"><span>Name</span><span>Grade</span><span>Bio Index</span><span>Rating</span><span></span></div>
      ${bwRows}
      ${bioSummary}
      <button type="button" class="btn-add" data-action="itemCreate" data-type="bioware">+ Bioware</button>
    </div>`;
  }

  _tabMatrix(actor, sys) {
    if (game.settings.get('The2ndChumming3e', 'matrixRuleset') === 'orthodox') {
      return this._tabMatrixOrthodox(actor, sys);
    }
    const modes = SR3E.matrixUserModes ?? [
      { name: 'Terminal',                abbreviation: 'TRM',     initiative: 'default', description: 'Classic computer terminal or device interface.' },
      { name: 'Augmented Reality',       abbreviation: 'AR',      initiative: 'default', description: 'Holographic overlay on real world.' },
      { name: 'Virtual Reality Cold Sim',abbreviation: 'VR-Cold', initiative: 'default', description: 'Full immersion via standard datajack or trodes.' },
      { name: 'Virtual Reality Hot Sim', abbreviation: 'VR-Hot',  initiative: 'matrix',  description: 'Full immersion with heightened reflexes.' },
    ];

    const currentMode    = sys.matrixUserMode ?? '';
    const activeHostId   = sys.activeHostId ?? '';
    const activeHost     = activeHostId ? actorFrom(activeHostId) : null;
    const equippedDeckId = sys.equippedCyberdeck ?? '';
    const deck           = equippedDeckId ? actor.items.get(equippedDeckId) : null;
    const decks          = actor.items.filter(i => i.type === 'cyberdeck' && !i.getFlag('The2ndChumming3e', 'stored')).sort((a, b) => a.name.localeCompare(b.name));
    const programs       = actor.items.filter(i => i.type === 'program'   && !i.getFlag('The2ndChumming3e', 'stored')).sort((a, b) => a.name.localeCompare(b.name));

    const vcrActive = game.actors?.some(a =>
      a.type === 'vehicle' && a.system?.driverActorId === actor.id && a.system?.controlMode === 'vcr'
    ) ?? false;
    const vrActive  = currentMode === 'VR-Cold' || currentMode === 'VR-Hot';

    // --- User mode buttons ---
    const modeButtons = modes.map(m => {
      const active = currentMode === m.abbreviation;
      return '<button type="button"' +
        ' class="sr-veh-mode-btn' + (active ? ' sr-veh-vcr-active' : '') + '"' +
        ' data-action="setMatrixMode" data-mode="' + m.abbreviation + '"' +
        ' title="' + m.description + '">' + m.abbreviation + '</button>';
    }).join('');

    // --- Cyberdeck list rows ---
    const deckRows = decks.map(d => {
      const isEquipped = d.id === equippedDeckId;
      const da = d.system.attributes ?? {};
      const equippedBadge = isEquipped ? ' <span style="color:var(--sr-accent);font-size:10px">● equipped</span>' : '';
      const btnStyle = isEquipped ? ' style="color:var(--sr-accent)"' : '';
      return `<div class="item-row" data-item-id="${d.id}">
        <span class="item-name">${d.name}${equippedBadge}</span>
        <span class="item-cell">MPCP ${da.mpcp?.base ?? 0}</span>
        <span class="item-cell">FW ${da.firewall?.base ?? 0}</span>
        <span class="item-cell">Resp ${da.response?.base ?? 0}</span>
        <div class="item-controls">
          <i class="fas fa-home" data-action="toggleStored" data-item-id="${d.id}"
             style="color:var(--sr-dim)" title="Put in storage"></i>
          <button type="button" class="btn-xs" data-action="equipCyberdeck" data-item-id="${d.id}"
                  title="${isEquipped ? 'Unequip' : 'Equip'}"${btnStyle}>${isEquipped ? '✓ Eq.' : 'Equip'}</button>
          <i class="fas fa-edit" data-action="itemEdit" data-item-id="${d.id}" title="Edit"></i>
          <i class="fas fa-trash" data-action="itemDelete" data-item-id="${d.id}" title="Delete"></i>
        </div>
      </div>`;
    }).join('');

    // --- Equipped deck stats + utility slots ---
    let deckStats = '';
    let utilitySlotSection = '';
    if (deck) {
      const da  = deck.system.attributes   ?? {};
      const ds  = deck.system.derivedStats  ?? {};
      const totalSlots  = da.mpcp?.base ?? 0;
      const burnedCount = (deck.system.utilitySlotsArray ?? []).filter(s => s.burned).length;
      const mcm = deck.system.damage?.matrixConditionMonitor ?? { boxes: 10, current: 0 };
      const mcmBoxes = Array.from({ length: mcm.boxes ?? 10 }, (_, i) => {
        const filled = (i + 1) <= (mcm.current ?? 0);
        return `<div class="${filled ? 'wound-box filled' : 'wound-box'}" style="width:14px;height:14px"></div>`;
      }).join('');

      const modeData    = modes.find(m => m.abbreviation === currentMode);
      const response    = da.response?.base ?? 0;
      const reactionVal = actor.system.derived?.initiative ?? actor.system.attributes?.reaction?.value ?? 0;
      const matrixBase  = reactionVal + (response * 2);
      const matrixDice  = 1 + response;
      const initDisplay = modeData?.initiative === 'matrix'
        ? `<span style="color:var(--sr-accent)">${matrixBase} + ${matrixDice}d6 (Matrix)</span>`
        : `${actor.system.derived?.initiative ?? 0} + ${actor.system.derived?.initiativeDice ?? 1}d6`;

      deckStats = `
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:6px 0 10px">
          <div class="derived-block"><span class="derived-label">MPCP</span><span class="derived-value">${da.mpcp?.base ?? 0}</span></div>
          <div class="derived-block"><span class="derived-label">Firewall</span><span class="derived-value">${da.firewall?.base ?? 0}</span></div>
          <div class="derived-block"><span class="derived-label">Response</span><span class="derived-value">${response}</span></div>
          <div class="derived-block"><span class="derived-label">Memory</span><span class="derived-value">${da.memory?.used ?? 0}/${da.memory?.total ?? 0} Mp</span></div>
          <div class="derived-block"><span class="derived-label">Slots</span><span class="derived-value">${totalSlots - burnedCount}/${totalSlots}</span></div>
          <div class="derived-block"><span class="derived-label">DTR</span><span class="derived-value">${da.dataTransferRate?.value ?? 0} Mp/CT</span></div>
          <div class="derived-block"><span class="derived-label">Flux</span><span class="derived-value">${da.fluxRating?.value ?? 1}${da.fluxRating?.wireless ? ' ✦' : ''}</span></div>
          <div class="derived-block"><span class="derived-label">Hack Pool +</span><span class="derived-value">${ds.hackingPoolBonus ?? 0}</span></div>
          <div class="derived-block"><span class="derived-label">Matrix Init</span><span class="derived-value">${initDisplay}</span></div>
        </div>
        <div style="margin-bottom:10px">
          <span class="derived-label" style="display:block;margin-bottom:4px">Matrix CM</span>
          <div style="display:flex;gap:3px">${mcmBoxes}</div>
        </div>`;

      // Utility slots — slot count auto-derived from MPCP rating (totalSlots/burnedCount set above)
      const memTotal     = da.memory?.total ?? 0;
      const memUsed      = da.memory?.used  ?? 0;
      const memOver      = memUsed > memTotal && memTotal > 0;
      const memBarPct    = memTotal > 0 ? Math.min(100, Math.round(memUsed / memTotal * 100)) : 0;
      const memColor     = memOver ? 'var(--sr-red)' : 'var(--sr-accent)';
      const memTextColor = memOver ? 'var(--sr-red)' : 'var(--sr-green)';
      const storedSlots  = deck.system.utilitySlotsArray ?? [];

      const slotRows = Array.from({ length: totalSlots }, (_, i) => {
        const slotNum = i + 1;
        const entry   = storedSlots.find(s => s.slot === slotNum);
        const burned  = entry?.burned ?? false;
        const u       = entry?.utility ?? null;
        const maxRtg  = u?.rating ?? 0;
        const curRtg  = u?.currentRating ?? maxRtg;
        const degraded = u && curRtg < maxRtg;
        const ratingDisplay = degraded
          ? `<span style="color:var(--sr-amber)">${curRtg}/${maxRtg}</span>`
          : (maxRtg || '');
        const burnBtnStyle = burned ? 'background:var(--sr-red-bg);color:var(--sr-red)' : '';
        const rowOpacity   = burned ? 'opacity:0.45;' : '';
        const utilCell = u && !burned
          ? `<span class="item-name" style="flex:2">${u.name}</span>
             <span class="item-cell">${u.type || '—'}</span>
             <span class="item-cell">${ratingDisplay || '—'}</span>
             <span class="item-cell">${u.sizeMp ?? 0} Mp</span>
             <span class="item-cell" style="font-size:10px;color:var(--sr-amber)">${u.degradable ? '⚠ Deg.' : ''}</span>
             <div class="item-controls">
               <i class="fas fa-dice-d6 rollable" data-action="rollSlotProgram"
                  data-deck-id="${deck.id}" data-slot="${slotNum}"
                  title="Roll/Execute program (Shift: real dice)"></i>
               <button type="button" class="btn-xs" data-action="ejectSlot"
                       data-deck-id="${deck.id}" data-slot="${slotNum}"
                       style="color:var(--sr-red)" title="Eject program">✕</button>
             </div>`
          : `<span class="item-name" style="flex:2;color:var(--sr-dim);font-style:italic">
               ${burned ? '— burned —' : 'Drop program here…'}
             </span>
             <span class="item-cell"></span><span class="item-cell"></span>
             <span class="item-cell"></span><span class="item-cell"></span>
             <div class="item-controls"></div>`;
        return `<div class="item-row" style="${rowOpacity}cursor:${burned||!u?'default':'inherit'}"
                    data-slot-row data-slot="${slotNum}" data-deck-id="${deck.id}"
                    data-slot-burned="${burned}">
          <span class="item-cell" style="min-width:22px;color:var(--sr-muted)">${slotNum}</span>
          <button type="button" class="btn-xs" data-action="toggleBurnSlot"
                  data-deck-id="${deck.id}" data-slot="${slotNum}"
                  style="${burnBtnStyle}" title="${burned ? 'Unburn slot' : 'Mark slot as burned'}">
            ${burned ? '🔥' : '○'}
          </button>
          ${utilCell}
        </div>`;
      }).join('');

      const memBar = totalSlots > 0 ? `
        <div style="margin:4px 0 8px;padding:5px 8px;background:var(--sr-surface);border-radius:4px;font-size:12px">
          Memory: <strong style="color:${memTextColor}">${memUsed} / ${memTotal} Mp</strong>
          ${memOver ? ' <span style="color:var(--sr-red)">⚠ Over capacity</span>' : ''}
          <div style="height:4px;background:var(--sr-border);border-radius:2px;margin-top:4px">
            <div style="height:4px;border-radius:2px;width:${memBarPct}%;background:${memColor}"></div>
          </div>
        </div>` : '';

      utilitySlotSection = totalSlots > 0 ? `
        <h3 class="section-hdr" style="margin-top:0.8rem">Utility Slots — ${deck.name} (${totalSlots - burnedCount}/${totalSlots} slots)</h3>
        ${memBar}
        <div class="list-header"><span>#</span><span>Burn</span><span>Program</span><span>Type</span><span>Rtg</span><span>Size</span><span>Deg.</span><span></span></div>
        ${slotRows}` : `
        <h3 class="section-hdr" style="margin-top:0.8rem">Utility Slots — ${deck.name}</h3>
        <p class="empty-list">Set MPCP rating on the cyberdeck to enable slots.</p>`;
    }

    // --- Programs list (draggable into utility slots) ---
    const progRows = programs.length ? programs.map(p => `
      <div class="item-row" data-item-id="${p.id}" data-matrix-program-id="${p.id}"
           style="cursor:grab" title="Drag to install in a utility slot">
        <span class="item-name">${p.name}</span>
        <span class="item-cell">${p.system.type || '—'}</span>
        <span class="item-cell">${p.system.category || '—'}</span>
        <span class="item-cell">${p.system.rating ?? 0}</span>
        <span class="item-cell">${p.system.sizeMp ?? 0} Mp</span>
        <span class="item-cell">${p.system.degradable ? '⚠ Deg.' : ''}</span>
        ${this._itemControls(p.id, true, 'rollProgram', false)}
      </div>`).join('') : '<p class="empty-list">No programs.</p>';

    const conflictBanner = '';
    const modeDesc = currentMode
      ? `<div style="font-size:11px;color:var(--sr-muted);margin-bottom:10px">${modes.find(m => m.abbreviation === currentMode)?.description ?? ''}</div>`
      : '';
    const deckListHtml = decks.length
      ? `<div class="list-header"><span>Name</span><span>MPCP</span><span>FW</span><span>Resp</span><span></span></div>${deckRows}`
      : '<p class="empty-list">No cyberdecks.</p>';
    // 💻 / 📀 TODO 322 / 323 — the deck designer and programming calculator, prefilled from this decker.
    const designBtns = `<div class="sr3e-deck-design-btns" style="display:flex;gap:6px;margin:6px 0">
      <button type="button" class="btn-roll" data-action="openDeckDesigner" title="Price a cyberdeck from its parts (MDF p.13, p.33)">💻 Design a deck…</button>
      <button type="button" class="btn-roll" data-action="openProgramCalc" title="Size, price, TN and time for a utility or agent (MDF p.33, p.37)">📀 Write a program…</button></div>`;

    const inMatrix = vrActive || currentMode === 'TRM' || currentMode === 'AR';
    const hackSpent = sys.hackingPoolSpent ?? 0;
    const matrixInitBtn = (currentMode === 'VR-Hot' || currentMode === 'VR-Cold') ? `
      <button type="button" class="btn-roll" data-action="rollInitiative"
              style="background:var(--sr-surface);border-color:var(--sr-accent);color:var(--sr-accent)"
              title="Roll Matrix Initiative (Shift: physical dice)">⚡ Matrix Init</button>` : '';
    const refreshHackBtn = inMatrix && hackSpent > 0 ? `
      <button type="button" class="btn-sm" data-action="refreshHackingPool"
              title="Reset hacking pool to full">↺ Hack Pool</button>` : '';
    const inVR = currentMode === 'VR-Hot' || currentMode === 'VR-Cold';
    const dumpshockBtn = inVR ? `
        <button type="button" class="btn-roll" data-action="rollDumpshock"
                style="background:var(--sr-surface);border-color:var(--sr-amber);color:var(--sr-amber)"
                title="Trigger dumpshock (GM use — e.g. reboot, disconnect, power loss)">⚡ Dumpshock</button>` : '';
    const cybercombatBtn = inMatrix ? `
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
        <button type="button" class="btn-roll" data-action="rollCybercombat"
                style="background:var(--sr-red-bg);border-color:var(--sr-red);color:var(--sr-red)"
                title="Initiate cybercombat against an IC actor">⚡ Cybercombat</button>
        <button type="button" class="btn-roll" data-action="rollHackingAction"
                style="background:var(--sr-surface);border-color:var(--sr-accent);color:var(--sr-accent)"
                title="Roll a hacking action against a host node (checks Security Threshold, may increment Overwatch)">🔓 Hacking Action</button>
        ${dumpshockBtn}
        ${matrixInitBtn}
        ${refreshHackBtn}
      </div>` : '';

    const hostBadge = activeHost
      ? `<button type="button" data-action="openHost" data-actor-id="${activeHost.id}"
               style="font-size:11px;color:var(--sr-accent);margin-left:6px;background:none;border:none;cursor:pointer;padding:0;text-decoration:underline"
               title="Open host sheet">📡 ${activeHost.name}</button>`
      : (currentMode ? `<span style="font-size:11px;color:var(--sr-amber);margin-left:6px">⚠ No host selected</span>` : '');

    // ── Node tracking ─────────────────────────────────────────────────────────
    const currentNodeId = sys.currentMatrixNode ?? '';
    const matrixMarks   = Array.isArray(sys.matrixMarks) ? sys.matrixMarks : [];
    const linkLocked    = sys.linkLocked ?? false;
    const hostNodes     = activeHost ? (activeHost.system.nodes ?? []) : [];
    const currentNode   = hostNodes.find(n => n.id === currentNodeId) ?? null;

    const nodeOpts = hostNodes.map(n =>
      `<option value="${n.id}" ${n.id === currentNodeId ? 'selected' : ''}>${n.abbreviation ?? n.type ?? n.name}</option>`
    ).join('');

    const markChips = matrixMarks.map(nid => {
      const node  = hostNodes.find(n => n.id === nid);
      const label = node?.abbreviation ?? nid.substring(0, 6);
      return `<span title="${node?.name ?? nid}" style="display:inline-flex;align-items:center;gap:3px;background:var(--sr-green-bg);color:var(--sr-green);border-radius:3px;padding:1px 6px;font-size:11px;font-weight:600">
        ✓ ${label}
        <button type="button" data-action="removeMatrixMark" data-node-id="${nid}"
                style="background:none;border:none;cursor:pointer;color:var(--sr-muted);padding:0;margin-left:2px;line-height:1;font-size:10px">✕</button>
      </span>`;
    }).join('');

    let nodePromptsHtml = '';
    if (currentNode && activeHost) {
      const prompts = currentNode.prompts ?? [];
      const promptRows = prompts.map(p => {
        const marked    = matrixMarks.includes(currentNode.id);
        const needsMark = p.requiresMark && !marked;
        const rowStyle  = needsMark ? 'opacity:0.55' : '';
        const lockNote  = needsMark ? ' <span style="font-size:9px;color:var(--sr-amber)">(needs mark)</span>' : '';
        const owBadge   = p.overwatchOnFail ? '<span style="font-size:9px;color:var(--sr-amber);font-weight:600">OW↑</span>' : '<span></span>';
        const accessBadge = p.grantsAccess ? '<span style="font-size:9px;color:var(--sr-green);font-weight:600">+mark</span>' : '<span></span>';
        const promptJson  = JSON.stringify(p).replace(/&/g, '&amp;').replace(/'/g, '&#39;').replace(/"/g, '&quot;');
        return `<div class="item-row" style="${rowStyle}">
          <span class="item-name">${p.name}${lockNote}</span>
          <span class="item-cell" style="font-size:10px;color:var(--sr-muted)">${p.test ?? ''}</span>
          <span class="item-cell">${owBadge}</span>
          <span class="item-cell">${accessBadge}</span>
          <div class="item-controls">
            <button type="button" class="btn-xs" data-action="useNodePrompt"
                    data-node-id="${currentNode.id}"
                    data-prompt="${promptJson}"
                    title="${(p.description ?? p.name).replace(/"/g, '&quot;')}">Use</button>
          </div>
        </div>`;
      }).join('');
      nodePromptsHtml = `
        <h3 class="section-hdr" style="margin-top:0.8rem">Prompts — ${currentNode.abbreviation ?? currentNode.name}</h3>
        <div class="list-header"><span>Action</span><span>Test</span><span>OW</span><span>Mark</span><span></span></div>
        ${promptRows || '<p class="empty-list">No prompts defined for this node.</p>'}`;
    }

    const nodeTrackingHtml = activeHost ? `
      <div style="display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin:6px 0">
        <label style="display:flex;align-items:center;gap:6px;font-size:12px">
          Node:
          <select name="system.currentMatrixNode" style="min-width:110px">
            <option value="">— none —</option>
            ${nodeOpts}
          </select>
        </label>
        <label style="display:flex;align-items:center;gap:4px;font-size:12px">
          <input type="checkbox" name="system.linkLocked" ${linkLocked ? 'checked' : ''}>
          🔒 Link-Locked
        </label>
        <button type="button" class="btn-xs" data-action="addMatrixMark" title="Manually add a mark to a node">+ Mark</button>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px">
        ${markChips || '<span style="font-size:11px;color:var(--sr-muted)">No marks</span>'}
      </div>
      ${nodePromptsHtml}` : '';

    return `<div class="tab ${this._activeTab === 'matrix' ? 'active' : ''}" data-tab="matrix" style="overflow-y:auto">
      ${conflictBanner}
      ${this._dataSearchButton()}
      <h3 class="section-hdr">User Mode</h3>
      <div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px">
        <div class="sr-veh-modes" style="flex-wrap:wrap;gap:6px;margin:0">${modeButtons}</div>
        ${hostBadge}
      </div>
      ${modeDesc}
      ${nodeTrackingHtml}
      ${cybercombatBtn}
      <h3 class="section-hdr" style="margin-top:0.8rem">Cyberdecks</h3>
      ${deckListHtml}
      ${designBtns}
      ${deck ? deckStats : ''}
      ${utilitySlotSection}
      <h3 class="section-hdr" style="margin-top:1rem">Programs</h3>
      <div class="list-header"><span>Name</span><span>Type</span><span>Category</span><span>Rtg</span><span>Size</span><span>Deg.</span><span></span></div>
      ${progRows}
      <div style="display:flex;gap:8px;margin-top:8px">
        <button type="button" class="btn-add" data-action="itemCreate" data-type="cyberdeck">+ Add Cyberdeck</button>
        <button type="button" class="btn-add" data-action="itemCreate" data-type="program">+ Add Program</button>
      </div>
      ${this._riggerEWBlock(sys)}
    </div>`;
  }

  // Rigger Electronic-Warfare deck stats (Flux / Footprint dice on the vehicle side).
  // Display + edit only — the Signal Monitor and ECM/ECCM live on the controlled vehicle.
  _riggerEWBlock(sys) {
    const ew = sys.ew ?? {};
    const _f = (key, label, title) => `
      <label class="derived-block" title="${title}" style="cursor:text">
        <span class="derived-label">${label}</span>
        <input type="number" name="system.ew.${key}" value="${ew[key] ?? 0}" min="0"
               class="derived-value" style="width:100%;text-align:center;background:var(--sr-surface);border:1px solid var(--sr-border);border-radius:3px"/>
      </label>`;
    const ivis = ew.ivisPool ?? {};
    const ivisVal = ivis.value ?? 0;
    const ivisMax = ivis.max ?? 0;
    return `
      <h3 class="section-hdr" style="margin-top:1rem">Rigger — Electronic Warfare</h3>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:6px 0">
        ${_f('deckRating',     'Deck',     'Remote-control deck rating — the TN an intruder rolls against your network')}
        ${_f('fluxRating',     'Flux',     'Deck Flux — broadcast range + complementary dice (min Flux, skill) in MIJI')}
        ${_f('protocolModule', 'Protocol', 'Protocol-emulation module rating — defender TN for Meaconing/Intrusion/Interference')}
      </div>
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:4px 0">
        <button type="button" class="btn-sm" data-action="ivisTest" title="BattleTac IVIS Test — Small Unit Tactics vs TN 5 (R3 p.43)">📶 IVIS Test</button>
        <span style="font-size:12px">IVIS Pool: <strong>${ivisVal}</strong> / ${ivisMax}</span>
        <button type="button" class="btn-xs" data-action="ivisSpend" ${ivisVal > 0 ? '' : 'disabled'} title="Spend 1 IVIS Pool die">−1</button>
        <button type="button" class="btn-xs" data-action="ivisClear" ${ivisMax > 0 ? '' : 'disabled'} title="Expire the IVIS Pool (task complete / new task)">Clear</button>
        <button type="button" class="btn-sm" data-action="rollDumpshock"
                style="border-color:var(--sr-amber);color:var(--sr-amber)"
                title="Rigger dump shock — dumped from the RC network or jacked out of a vehicle (SR3 p.156)">⚡ Dump Shock</button>
      </div>
      <div style="font-size:11px;color:var(--sr-muted)">Electronics (Electronic Warfare) skill drives all MIJI rolls. ECM/ECCM and the Signal Monitor live on the controlled vehicle. The IVIS Pool is shared by the drone group and refreshes each Combat Turn.</div>`;
  }

  // ── Orthodox SR3 Matrix Tab ─────────────────────────────────────────────────

  _tabMatrixOrthodox(actor, sys) {
    const deck     = sys.orthodoxDeck    ?? {};
    const run      = sys.orthodoxRunState ?? {};
    const intl     = sys.attributes?.intelligence?.value ?? 0;

    const mccp     = deck.mccp     ?? 0;
    const masking  = deck.masking  ?? 0;
    const sleaze   = deck.sleazeRating ?? 0;
    const resp     = deck.responseIncrease ?? 0;

    // Derived
    const hackingPool    = actor.system.derived?.hackingPool ?? 0;   // TODO 275: the one derived pool
    const detectFactor   = sleaze > 0
      ? Math.ceil((masking + sleaze) / 2)
      : Math.ceil(masking / 2);
    // The interface ticks (Matrix pp.18-21). The initiative shown is the VR-Hot one, from the natural Reaction the roll uses.
    const asist       = OrthodoxAsist.flagsOf(actor);
    const asistInit   = OrthodoxAsist.initiative({ reaction: sys.attributes?.reaction?.base ?? 0, intelligence: intl, response: resp, flags: asist });
    const matrixReaction = asistInit.reaction;
    const initDice       = asistInit.dice;
    const asistMpcp   = OrthodoxAsist.effectiveMpcp(mccp, asist.realityFilter);
    const _tick = (key, label, title) => `
      <label style="font-size:11px;display:flex;align-items:center;gap:4px" title="${title}">
        <input type="checkbox" data-action="toggleAsist" data-key="${key}"${asist[key] ? ' checked' : ''}${this.isEditable ? '' : ' disabled'}/> ${label}
      </label>`;

    // Validation hints
    const personaTotal  = (deck.bod ?? 0) + (deck.evasion ?? 0) + (deck.masking ?? 0) + (deck.sensor ?? 0);
    const personaMax    = asistMpcp * 3;
    const respMax       = mccp > 0 ? Math.floor(mccp / 4) : 0;
    const personaWarn   = mccp > 0 && personaTotal > personaMax
      ? `<span style="color:var(--sr-red);font-size:10px"> Total exceeds MPCP×3 (${personaMax})</span>` : '';
    const respWarn      = mccp > 0 && resp > respMax
      ? `<span style="color:var(--sr-red);font-size:10px"> Exceeds MPCP÷4 (${respMax})</span>` : '';

    // Run state
    const alertLevel  = run.alertLevel ?? 'none';
    const tally       = run.securityTally ?? 0;
    const hostId      = run.currentHostId ?? '';
    const currentHost = hostId ? actorFrom(hostId) : null;
    const hostBadge   = currentHost
      ? `<span style="color:var(--sr-accent);font-size:11px">📡 ${currentHost.name}</span>`
      : `<span style="font-size:11px;color:var(--sr-muted)">Not logged in</span>`;

    const alertColors = { none: 'var(--sr-muted)', passive: 'var(--sr-amber)', active: 'var(--sr-red)' };
    const alertLabels = { none: 'No Alert', passive: 'Passive Alert', active: 'Active Alert' };
    const alertBtns   = ['none', 'passive', 'active'].map(lvl => {
      const active = alertLevel === lvl;
      return `<button type="button" class="sr-veh-mode-btn${active ? ' sr-veh-vcr-active' : ''}"
        style="${active ? `background:${alertColors[lvl]};color:#111` : ''}"
        data-action="setOrthoAlertLevel" data-level="${lvl}">${alertLabels[lvl]}</button>`;
    }).join('');

    const _stat = (label, name, val, title = '') => `
      <label class="derived-block" title="${title}">
        <span class="derived-label">${label}</span>
        <input type="number" name="system.orthodoxDeck.${name}" value="${val}" min="0"
               class="derived-value" style="width:100%;text-align:center;background:var(--sr-surface);border:1px solid var(--sr-border);border-radius:3px"/>
      </label>`;

    const _persona = (label, name, val) => _stat(label, name, val, `Persona program — max ${mccp} (MPCP Rating). Total of all four persona programs may not exceed MPCP×3.`);

    return `<div class="tab ${this._activeTab === 'matrix' ? 'active' : ''}" data-tab="matrix" style="overflow-y:auto">
      ${this._dataSearchButton()}
      <h3 class="section-hdr" style="display:flex;align-items:center;justify-content:space-between;">
        <span>Cyberdeck</span>
        <button type="button" class="btn-xs" data-action="addOrthodoxCyberdeck"
          title="Pick a cyberdeck from the Orthodox SR3 compendium and load its stats">
          📦 Browse Cyberdecks
        </button>
      </h3>
      <div style="margin-bottom:6px">
        <label style="font-size:12px;display:flex;align-items:center;gap:6px">
          <span style="color:var(--sr-muted);min-width:80px">Model</span>
          <input type="text" name="system.orthodoxDeck.deckModel" value="${deck.deckModel ?? ''}"
                 style="flex:1;background:var(--sr-surface);border:1px solid var(--sr-border);border-radius:3px;padding:2px 4px;color:var(--sr-text)">
        </label>
      </div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:8px">
        ${_stat('MPCP', 'mccp', mccp, 'Master Persona Control Program — central cyberdeck rating. Persona programs may not exceed this value individually; total may not exceed MPCP×3.')}
        ${_stat('Hardening', 'hardening', deck.hardening ?? 0, 'Reduces Power of Black IC damage by this amount. Also raises TN for Gray IC Attack Tests by 1 per point of Hardening.')}
        ${_stat('Act. Mem', 'activeMemory', deck.activeMemory ?? 0, 'Active Memory (Mp) — limits utility programs loaded simultaneously. 1 Mp per Mp of utility rating.')}
        ${_stat('Store Mem', 'storageMemory', deck.storageMemory ?? 0, 'Storage Memory (Mp) — total storage for all programs.')}
        ${_stat('I/O Speed', 'ioSpeed', deck.ioSpeed ?? 0, 'Upload/download rate in Mp per Combat Turn.')}
        ${_stat('Response', 'responseIncrease', resp, `Response Increase — each point adds +2 to Reaction and +1d6 to initiative. Max 3; max = MPCP÷4 (${respMax}).`)}
      </div>
      <h3 class="section-hdr">Interface</h3>
      <div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:4px">
        ${_tick('pureDNI', 'Pure DNI', 'Intelligence as Matrix Reaction; on hot ASIST also +2 and +1D6 (Matrix p.18). Switching takes a Simple Action and counts from the next Combat Turn.')}
        ${_tick('realityFilter', 'Reality filter on', '+2 Matrix Reaction and +1D6, effective MPCP 1 lower (Matrix pp.19-20). Switching takes a Complex Action and counts from the next Combat Turn.')}
        ${_tick('filterBorrowed', 'Filter is someone else\'s', 'A filter made for another user: no bonus and +2 to target numbers (Matrix p.20).')}
        ${_tick('trodes', 'Trodes', 'Instead of a datajack: Matrix Reaction halved (minimum 1) and at most 2D6 (Matrix p.18). Fitting them takes 3 Combat Turns.')}
        ${_tick('iccm', 'ICCM filter', 'Jack-out test −2 against black IC; black IC and sparky are resisted with Body and Willpower, the better used (Matrix p.21, p.109). No help against psychotropic effects.')}
        ${_tick('noRas', 'No RAS override', 'Built without one, or disconnected: +8 Perception and +4 to every other test while jacked in, instead of +8 to physical actions and Perception (Matrix p.19).')}
      </div>
      ${OrthodoxAsist.inVR(sys.matrixUserMode) ? `<div style="font-size:11px;color:var(--sr-amber);margin-bottom:6px">Jacked in: ${asist.noRas
        ? '+8 Perception and +4 to every other test' : '+8 to physical actions and Perception Tests'} (Matrix p.19), pre-filled in the roll windows.</div>` : ''}
      ${asist.realityFilter ? `<div style="font-size:11px;color:var(--sr-amber);margin-bottom:6px">Reality filter: effective MPCP ${asistMpcp} (persona programs and Hacking Pool).</div>` : ''}

      <h3 class="section-hdr">Persona Programs${personaWarn}</h3>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:8px">
        ${_persona('Bod', 'bod', deck.bod ?? 0)}
        ${_persona('Evasion', 'evasion', deck.evasion ?? 0)}
        ${_persona('Masking', 'masking', masking)}
        ${_persona('Sensor', 'sensor', deck.sensor ?? 0)}
      </div>
      <div style="font-size:11px;color:var(--sr-muted);margin-bottom:8px">
        Persona total: <strong>${personaTotal}</strong> / ${personaMax} (MPCP×3) — no single program may exceed MPCP (${asistMpcp}).
      </div>

      <h3 class="section-hdr">Utilities (Active)</h3>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:6px">
        ${_stat('Sleaze', 'sleazeRating', sleaze, 'Sleaze utility rating — raises your Detection Factor: ⌈(Masking + Sleaze) ÷ 2⌉. A Deception program by any other name.')}
      </div>
      ${this._orthodoxProgramList(actor, sys)}

      <h3 class="section-hdr">Derived Stats</h3>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:8px">
        <div class="derived-block" title="Hacking Pool = ⌊(Intelligence + MPCP) ÷ 3⌋. Adds to any System Test, attack or defence test, or manoeuvre test.">
          <span class="derived-label">Hacking Pool</span>
          <span class="derived-value">${hackingPool}</span>
        </div>
        <div class="derived-block" title="Detection Factor = ⌈(Masking + Sleaze) ÷ 2⌉ (or ½ Masking if no Sleaze). The host rolls its Security Value dice vs this TN.">
          <span class="derived-label">Detect. Factor</span>
          <span class="derived-value">${detectFactor}</span>
        </div>
        <div class="derived-block" title="VR-Hot Matrix Initiative: ${asistInit.lines.join('; ')}. Wired reflexes and other physical enhancements do not apply.">
          <span class="derived-label">Matrix Init.</span>
          <span class="derived-value">${matrixReaction} + ${initDice}d6</span>
        </div>
      </div>
      ${sys.derived?.hackingPoolBlocked ? `<div style="font-size:11px;color:var(--sr-amber);margin-bottom:8px">${sys.derived.hackingPoolBlocked}</div>` : ''}
      ${asistInit.lines.length > 1 ? `<div style="font-size:11px;color:var(--sr-muted);margin-bottom:8px">
        ${asistInit.lines.join('<br>')}<br>VR-Hot: ${matrixReaction} + ${initDice}d6${respWarn}
      </div>` : ''}

      <h3 class="section-hdr">Current Run</h3>
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">
        <label style="font-size:11px" title="Only VR-Hot uses Matrix Initiative; the other modes use the decker's own meat-world Initiative (MDF p.10).">
          User mode:
          <select name="system.matrixUserMode">
            ${[['', '— none —'], ['TRM', 'Tortoise'], ['AR', 'AR'], ['VR-Cold', 'VR-Cold'], ['VR-Hot', 'VR-Hot']]
              .map(([v, l]) => `<option value="${v}" ${(sys.matrixUserMode ?? '') === v ? 'selected' : ''}>${l}</option>`).join('')}
          </select>
        </label>
        ${hostBadge}
        <button type="button" class="btn-xs" data-action="setOrthoHost" title="${currentHost ? 'Change linked host' : 'Link to a host actor'}">
          ${currentHost ? '⇄ Change' : '📡 Set Host'}
        </button>
        ${currentHost ? `<button type="button" class="btn-xs" data-action="clearOrthoHost" title="Disconnect from host (log off)">✕ Log Off</button>` : ''}
        <label style="font-size:12px;display:flex;align-items:center;gap:6px">
          Security Tally:
          <input type="number" name="system.orthodoxRunState.securityTally" value="${tally}" min="0"
                 style="width:60px;text-align:center;background:var(--sr-surface);border:1px solid var(--sr-border);border-radius:3px;color:var(--sr-text)">
        </label>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px">
        ${alertBtns}
      </div>
      <div style="font-size:11px;color:var(--sr-muted);margin-bottom:8px">
        The security tally accumulates as the host scores successes on Security Tests. Trigger steps (set by the GM on the Host sheet) activate IC and alerts. Passive Alert raises all subsystem ratings by 2.
      </div>

      <h3 class="section-hdr">Matrix Actions</h3>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px">
        <button type="button" class="btn-roll" data-action="rollOrthodoxSystemTest"
                title="Run a System Test vs a host subsystem (Computer skill vs Subsystem Rating; host counter-rolls Security Value vs Detection Factor)"
                ${!currentHost ? 'disabled' : ''}>💻 System Test</button>
        <button type="button" class="btn-roll" data-action="rollOrthodoxCybercombat"
                title="Attack deployed IC or another decker's persona on the current host (attack, Black Hammer, Killjoy, Slow vs the Cybercombat TN; the target resists)"
                ${!currentHost ? 'disabled' : ''}>⚔ Cybercombat</button>
        <button type="button" class="btn-roll" data-action="rollOrthodoxManeuver"
                title="Combat maneuver, a Simple Action: Evade Detection, Parry Attack or Position Attack (Evasion vs Sensor, SR3 pp.224-225)"
                ${!currentHost ? 'disabled' : ''}>🎭 Maneuver</button>
        <button type="button" class="btn-roll" data-action="rollDumpshock"
                style="background:var(--sr-surface);border-color:var(--sr-amber);color:var(--sr-amber)"
                title="Dump shock — crashed off, or jacked out without a clean logoff (SR3 p.227)">⚡ Dumpshock</button>
        <button type="button" class="btn-roll" data-action="openOrthoWorms"
                title="Worms: plant, check for and remove them (Matrix pp.92-94)">🪱 Worms</button>
      </div>
      ${game.user.isGM && OrthodoxWorms.of(actor).length ? `<div style="font-size:11px;color:var(--sr-amber);margin-bottom:8px">Worms on this deck (GM only): ${
        OrthodoxWorms.of(actor).map(w => `${WORM_TYPES[w.type]?.label ?? w.type} ${w.rating}`).join(', ')}</div>` : ''}
      ${!currentHost ? `<div style="font-size:11px;color:var(--sr-muted);margin-bottom:8px">Log on to a host to enable matrix actions.</div>` : ''}

      ${mccp > 0 ? this._orthodoxMatrixCMTrack(sys) : ''}

      ${this._riggerEWBlock(sys)}
    </div>`;
  }

  _orthodoxProgramList(actor, sys) {
    const programs = actor.items.filter(i => i.type === 'program');
    const memAvail = sys.orthodoxDeck?.activeMemory ?? 0;

    const CAT_LABELS = { utility: 'Utility', comms: 'Comms', attack: 'Attack', defense: 'Defense' };
    const CAT_COLORS = {
      utility:  'var(--sr-accent)',
      comms:    'var(--sr-muted)',
      attack:   'var(--sr-red)',
      defense:  'var(--sr-green)',
    };

    const memUsed = programs.reduce((sum, p) => {
      const r = p.system.rating ?? 0, m = p.system.multiplier ?? 0;
      return sum + (r * r * m);
    }, 0);
    const memOver = memAvail > 0 && memUsed > memAvail;

    const wormLost = OrthodoxWorms.lostBy(OrthodoxWorms.of(actor));   // a spawnworm's drain, Matrix p.93
    const rows = programs.length
      ? programs.map(p => {
          const cat  = p.system.category ?? 'utility';
          const mult = p.system.multiplier ?? 0;
          const r    = p.system.rating ?? 0;
          const size = r > 0 ? r * r * mult : 0;
          return `
            <div class="item-row" data-item-id="${p.id}">
              <span class="item-name" style="cursor:pointer" data-action="itemEdit" data-item-id="${p.id}">${p.name}</span>
              ${wormLost[p.id] ? `<span style="color:var(--sr-red);font-size:10px" title="Drained by a spawnworm (Matrix p.93)">−${wormLost[p.id]} 🪱</span>` : ''}
              ${p.system.tarState ? `<span style="color:var(--sr-red);font-size:10px">⚠ ${p.system.tarState}
                <button type="button" class="btn-xs" data-action="reloadProgram" data-item-id="${p.id}"
                  title="${p.system.tarState === 'corrupted'
                    ? 'Corrupted by tar pit IC: reload from outside the deck, after jacking out (SR3 p.229)'
                    : 'Load a fresh copy with a Swap Memory operation (SR3 p.228)'}">↻ Reload</button></span>` : ''}
              <span class="item-cell" style="font-size:10px;color:${CAT_COLORS[cat] ?? 'var(--sr-muted)'}">
                ${CAT_LABELS[cat] ?? cat}
              </span>
              <span class="item-cell">
                <input type="number" class="odm-prog-rating" data-item-id="${p.id}"
                  value="${r}" min="0" max="20" title="Program rating"
                  style="width:38px;text-align:center;background:var(--sr-surface);border:1px solid var(--sr-border);border-radius:3px;color:var(--sr-text)">
              </span>
              <span class="item-cell" style="font-size:11px;color:var(--sr-muted);" title="Active memory used = Rating² × ${mult} Mp">
                ${size > 0 ? `${size} Mp` : `×${mult}`}
              </span>
              ${this._itemControls(p.id, false, null, false)}
            </div>`;
        }).join('')
      : `<p class="empty-list">No programs loaded.</p>`;

    const memBar = memAvail > 0
      ? `<div style="font-size:11px;margin-bottom:6px;${memOver ? 'color:var(--sr-red);font-weight:bold' : 'color:var(--sr-muted)'}">
           Active memory: <strong>${memUsed}</strong> / ${memAvail} Mp${memOver ? ' — OVER CAPACITY' : ' used'}
         </div>`
      : `<div style="font-size:11px;color:var(--sr-dim);margin-bottom:6px">Set Active Memory above to track capacity.</div>`;

    return `
      <div style="margin-bottom:10px">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px">
          <h3 class="section-hdr" style="margin:0">Loaded Programs</h3>
          <button type="button" class="btn-xs" data-action="addOrthodoxProgram"
            title="Add a program from the Orthodox SR3 compendium">
            + Browse Programs
          </button>
        </div>
        <div class="list-header">
          <span>Name</span>
          <span>Category</span>
          <span>Rating</span>
          <span>Mem (Mp)</span>
          <span></span>
        </div>
        ${rows}
        ${memBar}
      </div>`;
  }

  _orthodoxMatrixCMTrack(sys) {
    const cm    = sys.orthodoxMatrixCM?.value ?? 0;
    const max   = 10;
    const boxes = Array.from({ length: max }, (_, i) => {
      const n      = i + 1;
      const filled = n <= cm;
      const crash  = cm >= max;
      return `<div class="${filled ? 'wound-box filled' : 'wound-box'}${crash && filled ? ' wound-box-dead' : ''}"
        data-action="toggleOrthoMatrixCM" data-box="${n}"
        style="cursor:pointer;${filled && n === max ? 'outline:2px solid var(--sr-red);' : ''}"></div>`;
    }).join('');

    // Orthodox: the standard monitor's modifiers, Light +1 / Moderate +2 / Serious +3 (SR3 p.125, p.226) — not MDF p.12's table.
    const pen = OrthodoxCybercombat.cmPenalty(cm);
    const crashBadge = cm >= max
      ? `<span style="color:var(--sr-red);font-size:11px;font-weight:bold;margin-left:8px">⚡ CRASHED — Dumpshock!</span>`
      : (pen ? `<span style="color:var(--sr-amber);font-size:11px;margin-left:8px">+${pen} TN to its tests</span>` : '');

    return `
      <h3 class="section-hdr">Matrix Condition Monitor</h3>
      <div class="wound-track-container" style="margin-bottom:8px">
        <div class="wound-track">
          <span class="wound-track-label">Matrix CM</span>
          <div class="wound-boxes">${boxes}</div>
          ${crashBadge}
        </div>
        <div class="damage-buttons">
          <button type="button" class="damage-btn" data-action="toggleOrthoMatrixCM" data-amount="1"  title="Light (1 box)">L</button>
          <button type="button" class="damage-btn" data-action="toggleOrthoMatrixCM" data-amount="3"  title="Moderate (3 boxes)">M</button>
          <button type="button" class="damage-btn" data-action="toggleOrthoMatrixCM" data-amount="6"  title="Serious (6 boxes)">S</button>
          <button type="button" class="damage-btn" data-action="toggleOrthoMatrixCM" data-amount="10" title="Deadly — Crash">D</button>
          <button type="button" class="damage-btn damage-btn-heal" data-action="toggleOrthoMatrixCM" data-amount="-1" title="Heal 1 box">−</button>
        </div>
      </div>
      <div style="font-size:11px;color:var(--sr-muted);margin-bottom:10px">
        Damage: +1 TN from box 1, +2 from box 3, +3 from box 6 (SR3 p.125, p.226); 10 boxes crashes. Click boxes or use L/M/S/D buttons to apply damage.
      </div>`;
  }

  /**
   * Cybermancy · M&M pp.50-59 (TODO 111) — the cyberzombie block on the Cyber tab.
   *
   * ⚠ **Shown for the GM, or once the flag is set.** Nothing schedules the CDS test: the table's
   * interval is campaign time this system does not track, so the interval is stated and the GM rolls
   * when it is due.
   */
  _cyberzombieLine(actor) {
    const CZ  = game.sr3e.Cyberzombie;
    const cy  = actor.system?.cybermancy ?? {};
    const gm  = game.user.isGM;
    const is  = !!cy.is;
    if (!is && !gm) return '';
    const ess  = actor.system?.attributes?.essence?.value ?? 6;
    const test = is ? CZ.cdsTest(ess) : null;
    const wil  = actor.system?.attributes?.willpower?.value ?? 0;
    const treatments = Math.max(0, Number(cy.treatments) || 0);
    if (!is) {
      return `<div class="sr-carried-line">
        <span style="color:var(--sr-muted)">⚰ Not a cyberzombie</span>
        <a data-action="toggleCybermancy" style="cursor:pointer;margin-left:auto;color:var(--sr-muted)"
           title="Mark this character as kept alive by cybermancy (M&amp;M pp.50-54). Only then may Essence go to 0 or below.">＋ mark cyberzombie</a>
      </div>`;
    }
    return `
      <div class="sr-carried-line" style="border-color:var(--sr-red)"
           title="Cybermancy — M&amp;M pp.50-59. The CDS interval is campaign time; the GM rolls when it is due.">
        <span style="color:var(--sr-red)">⚰ Cyberzombie</span>
        ${test ? `<span>CDS: Willpower (${test.tn}), one test every ${test.months} months (${CZ.PAGE})</span>` : ''}
        ${cy.cds
          ? `<span style="color:var(--sr-red)">HAS CDS — ${CZ.CDS_EFFECTS.note}; dies in ${CZ.weeksToLive(wil)} weeks</span>
             <span style="color:var(--sr-dim)">treatment: Spell Resistance (${CZ.treatmentTN(treatments)}) in a delta clinic — ⚠ SUCCESS kills</span>`
          : ''}
        ${cy.cancer ? '<span style="color:var(--sr-red)">cancer from the operation (p.59)</span>' : ''}
        ${gm ? `<a data-action="cdsCheck" style="cursor:pointer;color:var(--sr-gold)" title="Roll the periodic Willpower Test (M&amp;M p.59).">🎲 CDS check</a>
                <a data-action="toggleCds" style="cursor:pointer;color:var(--sr-muted)" title="${cy.cds ? 'Clear CDS — treated, or the GM is overruling it.' : 'Mark CDS — the Willpower Test was failed.'}">${cy.cds ? '✕ clear CDS' : '＋ mark CDS'}</a>
                <a data-action="toggleCybermancy" style="cursor:pointer;margin-left:auto;color:var(--sr-muted)" title="No longer a cyberzombie.">✕ not a cyberzombie</a>` : ''}
      </div>`;
  }

  /**
   * TLE-x from a move-by-wire system · M&M p.60 (TODO 110). Shown only when the character HAS the
   * system — nobody else can develop it. ⚠ Every effect is situational and the book hands each
   * situation to the GM, so this states them and applies none.
   */
  _tlexLine(actor) {
    const MBW = game.sr3e.MoveByWire;
    const mbw = game.sr3e.SR3EStress.moveByWire(actor);
    if (!mbw) return '';
    const tlex   = actor.system?.tlex ?? {};
    const has    = !!tlex.has;
    const surg   = Math.max(0, Number(tlex.surgeries) || 0);
    const months = MBW.stressEveryMonths(mbw.rating);
    const gm     = game.user.isGM;
    return `
      <div class="sr-carried-line" style="border-color:${has ? 'var(--sr-amber)' : 'var(--sr-border)'}"
           title="Move-by-wire's side effects — M&amp;M p.60. The Stress lands on Quickness and Reaction, and only therapeutic surgery removes it.">
        <span>🧠 Move-by-wire ${mbw.rating}</span>
        ${months ? `<span style="color:var(--sr-muted)">1 Stress every ${months} month${months === 1 ? '' : 's'}, to Quickness AND Reaction</span>` : ''}
        <span style="color:var(--sr-muted)">then unaugmented Willpower (${MBW.tlexTN(mbw.rating)}) or TLE-x</span>
        ${has
          ? `<span style="color:var(--sr-amber)">TLE-x: ${MBW.tlexNote()}</span>
             <span style="color:var(--sr-dim)">brain surgery ${surg}/${MBW.TLEX_SURGERY.limit}${MBW.surgeryExhausted(surg) ? ' — no more possible' : `, Correct Failure TN ${MBW.TLEX_SURGERY.targetNumber}`}</span>`
          : ''}
        ${gm ? `<a data-action="toggleTlex" style="cursor:pointer;margin-left:auto;color:var(--sr-muted)"
                  title="${has ? 'Clear TLE-x — brain surgery corrected it (it counts against the two allowed).' : 'Mark TLE-x — the Willpower test was failed.'}"
                  >${has ? '✕ cleared by surgery' : '＋ mark TLE-x'}</a>` : ''}
      </div>`;
  }

  /**
   * Stress Points on an implant · M&M p.124 (TODO 109). Blank at 0 — a healthy implant should not
   * shout. Amber from Light, red at Deadly, where it fails outright.
   */
  _stressCell(item) {
    const n = Math.max(0, Number(item.system?.stress) || 0);
    if (!n) return '<span class="item-cell">—</span>';
    const lvl = game.sr3e.Stress.level(n);
    const col = lvl === 'Deadly' ? 'var(--sr-red)' : lvl === 'Serious' ? 'var(--sr-red)' : 'var(--sr-amber)';
    return `<span class="item-cell" style="color:${col}" title="${lvl}${lvl === 'Deadly' ? ' — automatic failure' : ''} (M&amp;M p.126)">${n}</span>`;
  }

  _tabGear(actor) {
    const gear  = actor.items.filter(i => i.type === 'gear'        && !i.getFlag('The2ndChumming3e', 'stored'));
    const ammo  = actor.items.filter(i => i.type === 'ammunition'  && !i.getFlag('The2ndChumming3e', 'stored'));
    const drugs = actor.items.filter(i => i.type === 'drug'        && !i.getFlag('The2ndChumming3e', 'stored'));

    const gRows = gear.length ? gear.map(g => `
      <div class="item-row" data-item-id="${g.id}">
        <span class="item-name">${displayName(g)}${SR3EActorSheet.markChip(g)}</span>
        <span class="item-cell">${TokenSenses.isVisionGear(g.name)
          ? `<i class="fas ${g.getFlag('The2ndChumming3e', 'worn') ? 'fa-glasses' : 'fa-eye-slash'}" data-action="wearGear" data-item-id="${g.id}"
              style="cursor:pointer;${g.getFlag('The2ndChumming3e', 'worn') ? 'color:var(--sr-accent)' : 'color:var(--sr-dim)'}"
              title="${g.getFlag('The2ndChumming3e', 'worn') ? 'Worn — its vision applies to the token. Click to take off.' : 'Not worn — wear it for its vision on the token (TODO 299).'}"></i> ` : ''}×${g.system.quantity ?? 1}</span>
        <span class="item-cell">${Purchasing.priceText(g.system)}</span>
        <span class="item-cell col-xs">${g.system.weight ?? 0}</span>
        ${this._itemControls(g.id, false, 'rollWeapon', false)}
      </div>`).join('') : '<p class="empty-list">No gear.</p>';

    const aRows = ammo.length ? ammo.map(a => {
      const typeLabel = SR3E.ammoTypes[a.system.ammoType ?? 'regular']?.label ?? 'Regular';
      const load      = AmmoStock.loadLabel(a.system, SR3E.ammoLoadMechanisms);   // loose rounds are not clips (TODO 133)
      return `
      <div class="item-row" data-item-id="${a.id}">
        <span class="item-name">${a.name}</span>
        <span class="item-cell">${typeLabel}</span>
        <span class="item-cell" title="${load.title}">${load.code}</span>
        <span class="item-cell">${this._ammoStockCell(a)}</span>
        ${this._itemControls(a.id, false, 'rollWeapon', false)}
      </div>`;
    }).join('') : '<p class="empty-list">No ammunition.</p>';

    const dRows = drugs.length ? drugs.map(d => `
      <div class="item-row" data-item-id="${d.id}">
        <span class="item-name" title="${d.system.category ?? ''}">
          <button type="button" class="sr-drug-take" data-action="takeDrug" title="Take a dose (M&amp;M pp.105-109)">💊</button>
          ${d.name}</span>
        <span class="item-cell">${d.system.category ?? '-'}</span>
        <span class="item-cell" title="Addiction · Tolerance · Edge">${d.system.addiction || '-'}</span>
        <span class="item-cell">${d.system.cost ?? 0}¥</span>
        ${this._itemControls(d.id, false)}
      </div>`).join('') : '<p class="empty-list">No drugs or toxins.</p>';

    // ⚖ What the character is carrying · SR3 p.274 (TODO 126). The book's Encumbrance rules are the GM's
    // to impose — shown here, never enforced, and stored gear is not on the character (TODO 113).
    const carried = actor.items.filter(i => !i.getFlag('The2ndChumming3e', 'stored'));
    const kg      = CarriedLoad.total(carried, actor.system?.attributes?.body?.value ?? 0);
    const enc     = CarriedLoad.encumbrance(actor.system?.attributes?.strength?.value ?? 0, kg,
                                            actor.system?.attributes?.body?.value ?? 0);
    const encColour = enc.key === 'free' ? 'var(--sr-muted)' : enc.key === 'light' ? 'var(--sr-amber)' : 'var(--sr-red)';
    const loadLine = `
      <div class="sr-carried-line" title="Encumbrance is an OPTIONAL rule the gamemaster may impose (${CarriedLoad.PAGE}). Free to Strength × 5; then Strength × 10 / × 15 / × 20. Stored gear does not count.">
        <span>⚖ Carried <strong>${kg} kg</strong></span>
        <span style="color:var(--sr-muted)">free to ${enc.free} kg (Str × 5)</span>
        ${enc.over ? `<span style="color:${encColour}">— ${enc.label}: ${enc.note}${enc.wound && enc.key !== 'collapse' ? ` (after ${enc.afterTurns} Combat Turns)` : ''}</span>` : ''}
        <span style="color:var(--sr-dim);font-size:10px">${CarriedLoad.PAGE}, the GM's call</span>
      </div>`;

    return `<div class="tab ${this._activeTab === 'gear' ? 'active' : ''}" data-tab="gear" style="overflow-y:auto">
      ${loadLine}
      ${game.sr3e.SR3EOrders?.onOrderHtml?.(actor) ?? ''}
      ${game.sr3e.SR3EOrders?.recoveringHtml?.(actor) ?? ''}
      ${SR3EActorSheet.permitsHtml(actor)}
      ${game.sr3e.SR3EUpkeep?.sheetHtml?.(actor) ?? ''}
      <h3 class="section-hdr">Gear</h3>
      <div class="list-header"><span>Name</span><span>Qty</span><span>Cost</span><span class="col-xs" title="Weight (kg)">KG</span><span></span></div>
      ${gRows}
      <button type="button" class="btn-add" data-action="itemCreate" data-type="gear">+ Add Gear</button>
      <h3 class="section-hdr" style="margin-top:1rem">Ammunition</h3>
      <div class="list-header"><span>Name</span><span>Type</span><span>Load</span><span>Stock</span><span></span></div>
      ${aRows}
      <button type="button" class="btn-add" data-action="itemCreate" data-type="ammunition">+ Add Ammunition</button>
      <h3 class="section-hdr" style="margin-top:1rem">Drugs &amp; Toxins</h3>
      <div class="list-header"><span>Name</span><span>Category</span><span>Addiction</span><span>Cost</span><span></span></div>
      ${dRows}
      <button type="button" class="btn-add" data-action="itemCreate" data-type="drug">+ Add Drug</button>
      ${this._substancesBlock(actor)}
    </div>`;
  }

  /**
   * Substance use · M&M pp.108-110 (TODO 124) — one row per drug the character has taken: doses, the
   * current Addiction (• = addicted) and Tolerance, what is running, and the buttons that move the
   * record on. Every number is the GM's to edit on the record; nothing here rolls or applies by itself.
   */
  _substancesBlock(actor) {
    const D = game.sr3e.SR3EDrugs;
    const R = D?.rules;
    const subs = Object.entries(actor.system.substances ?? {}).filter(([, s]) => s);
    if (!R || !subs.length) return '';
    const btn = (key, op, label, title) =>
      `<button type="button" class="sr-drug-op" data-action="drugRecord" data-key="${key}" data-op="${op}" title="${title}">${label}</button>`;
    const WD = { withdrawal: 'Withdrawal +2', forced: 'Forced withdrawal +3', recovery: 'Recovering +1' };
    const rows = subs.map(([key, s]) => {
      const hooked = R.isAddicted(s);
      const state = [
        s.active ? `<span class="sr-drug-badge sr-drug-on" title="${s.active.duration ?? ''}">running${s.active.duration ? ` · ${s.active.duration}` : ''}</span>` : '',
        s.crash ? `<span class="sr-drug-badge sr-drug-crash">crashing${s.crash.duration ? ` · ${s.crash.duration}` : ''}</span>` : '',
        hooked ? '<span class="sr-drug-badge sr-drug-hooked">addicted</span>' : '',
        s.tolerant ? '<span class="sr-drug-badge">tolerant</span>' : '',
        s.withdrawal ? `<span class="sr-drug-badge sr-drug-wd">${WD[s.withdrawal]} · day ${s.days ?? 0}${s.withdrawal === 'recovery' ? ` of ${s.recoveryDays}` : ''}</span>` : '',
      ].join('');
      const ops = [
        s.active ? btn(key, 'wearOff', '⏳ Wears off', 'The drug wears off — its crash, and the tolerance test it owes') : '',
        s.crash ? btn(key, 'crashOver', '✔ Crash over', 'The crash has run its course') : '',
        !s.active && s.toleranceDue ? btn(key, 'tolerance', '🎲 Tolerance', `Body (${s.toleranceDue}) — M&M p.109`) : '',
        hooked && !s.withdrawal ? btn(key, 'fix', '🎲 Stretch fix', 'Skip one Fix Factor period — M&M p.109') : '',
        hooked ? btn(key, 'monthly', '🎲 Monthly', 'Addiction Effects — failure costs a point of Body (M&M p.109)') : '',
        hooked && !s.withdrawal ? btn(key, 'kick', '🎲 Kick it', `Willpower (${R.kickTN(s)}) — M&M pp.109-110`) : '',
        hooked && !s.withdrawal ? btn(key, 'forced', '⛓ No fix', 'No dose in time — forced withdrawal (M&M p.110)') : '',
        s.withdrawal ? btn(key, 'day', '⏭ A day passes', 'Withdrawal: −1 every two days; forced: −1 a day; recovery counts down (M&M p.110)') : '',
        btn(key, 'clear', '✕', 'Forget this record'),
      ].join('');
      return `<div class="sr-drug-rec">
        <div class="sr-drug-rec-head"><strong>${s.name}</strong> <span class="sr-drug-meta">dose ${s.doses ?? 0} · Addiction ${D.ratingText(s)} · Tolerance ${s.tolerance ?? '—'}${s.fixFactor ? ` · fix every ${s.fixFactor}` : ''}</span>${state}</div>
        <div class="sr-drug-ops">${ops}</div>
      </div>`;
    }).join('');
    const tn = game.sr3e.SR3EActor.drugTN(actor);
    return `<h3 class="section-hdr" style="margin-top:1rem">Substance use</h3>
      ${tn ? `<div class="sr-drug-standing">⚠ ${game.sr3e.SR3EActor.drugNote(actor)} on every test but Damage Resistance${(actor.system.derived?.drugConcentrationTN ?? 0) > tn ? ` — +${actor.system.derived.drugConcentrationTN} on concentration tasks, spellcasting included (apply the difference)` : ''}.</div>` : ''}
      ${rows}`;
  }

  _tabMagic(actor, sys) {
    const isAwakened = (sys.attributes?.magic?.base ?? 0) > 0;
    const spells     = actor.items.filter(i => i.type === 'spell');

    if (!isAwakened) return `
      <div class="tab ${this._activeTab === 'magic' ? 'active' : ''}" data-tab="magic">
        <p class="empty-list">Character is not Awakened (Magic attribute is 0).</p>
      </div>`;

    const d          = sys.derived ?? {};
    const mpAvail    = d.availableSpellPool ?? d.spellPool ?? 0;
    const mpTotal    = d.spellPool ?? 0;

    // Magic identity
    const tradition   = sys.magicTradition ?? '';
    const magicType   = sys.magicType      ?? '';
    const magicTotem  = sys.magicTotem     ?? '';
    const magicElement = sys.magicElement  ?? '';
    const magicStem    = sys.magicStem     ?? '';
    const traditionName = sys.magicTraditionName ?? '';

    const typeEntry  = SR3E.magicTypes.find(t => t.name === magicType);
    // No type set → no restriction; otherwise derive from astral field
    // Adepts perceive only with the Astral Perception power (SR3 p.169) — one rule with the 👁 vision column (TODO 299).
    const astralCap  = game.sr3e.TokenSenses.astralAccess({ magic: 1, magicType, typeCap: typeEntry?.astral ?? '', items: AdeptGeasa.liveItems(actor.items, sys.powerGeasa) });
    const canProject = astralCap === 'projection';
    const canPerceive = astralCap === 'projection' || astralCap === 'perception';

    const typeOptions = SR3E.magicTypes
      .filter(t => !tradition || t.traditions.includes(tradition))
      .map(t => `<option value="${t.name}" ${magicType === t.name ? 'selected' : ''}>${t.name}</option>`)
      .join('');

    const totemOptions = `
      <optgroup label="Totems">
        ${SR3E.magicTotems.map(t => `<option value="${t}" ${magicTotem === t ? 'selected' : ''}>${t}</option>`).join('')}
      </optgroup>
      <optgroup label="Loa">
        ${SR3E.magicLoa.map(l => `<option value="${l}" ${magicTotem === l ? 'selected' : ''}>${l}</option>`).join('')}
      </optgroup>`;

    const elementOptions = SR3E.magicElements
      .map(e => `<option value="${e}" ${magicElement === e ? 'selected' : ''}>${e}</option>`)
      .join('');

    const magicIdentityBlock = `
      <div style="margin-bottom:12px;padding:8px;background:var(--sr-surface);border:1px solid var(--sr-border);border-radius:var(--r)">
        <div style="font-size:11px;color:var(--sr-muted);margin-bottom:6px;text-transform:uppercase;letter-spacing:0.05em">Magic Identity</div>
        <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">
          <label style="display:flex;align-items:center;gap:6px;font-size:12px">Tradition
            <select name="system.magicTradition" id="sr-magic-tradition" style="font-size:12px">
              <option value="">—</option>
              <option value="Shamanic" ${tradition === 'Shamanic' ? 'selected' : ''}>Shamanic</option>
              <option value="Hermetic" ${tradition === 'Hermetic' ? 'selected' : ''}>Hermetic</option>
              <option value="Somatic"  ${tradition === 'Somatic'  ? 'selected' : ''}>Somatic</option>
            </select>
          </label>
          <label style="display:flex;align-items:center;gap:6px;font-size:12px">Type
            <select name="system.magicType" id="sr-magic-type" style="font-size:12px">
              <option value="">—</option>
              ${typeOptions}
            </select>
          </label>
          <div class="sr-magic-totem-wrap" style="display:${tradition === 'Shamanic' ? 'flex' : 'none'};align-items:center">
            <label style="display:flex;align-items:center;gap:6px;font-size:12px">Totem / Loa
              <select name="system.magicTotem" id="sr-magic-totem" style="font-size:12px">
                <option value="">—</option>
                ${totemOptions}
              </select>
            </label>
          </div>
          <label style="display:flex;align-items:center;gap:6px;font-size:12px" title="The tradition as the book or generator names it (Aztec Magic, Voodoo …); the Tradition select holds its Hermetic / Shamanic base.">Tradition name
            <input type="text" name="system.magicTraditionName" value="${foundry.utils.escapeHTML?.(traditionName) ?? traditionName}" style="width:130px;font-size:12px"/>
          </label>
          <div class="sr-magic-stem-wrap" style="display:${magicType === 'Wu Fa' ? 'flex' : 'none'};align-items:center">
            <label style="display:flex;align-items:center;gap:6px;font-size:12px" title="A Wu Fa casts only its stem's spell category and conjures only its stem's spirits (MitS p.19).">Stem
              <select name="system.magicStem" id="sr-magic-stem" style="font-size:12px">
                <option value="">—</option>
                ${WuFa.STEM_NAMES.map(e => `<option value="${e}" ${magicStem === e ? 'selected' : ''}>${e} — ${WuFa.STEMS[e].category.toLowerCase()}</option>`).join('')}
              </select>
            </label>
          </div>
          <div class="sr-magic-element-wrap" style="display:${magicType === 'Elementalist' ? 'flex' : 'none'};align-items:center">
            <label style="display:flex;align-items:center;gap:6px;font-size:12px">Element
              <select name="system.magicElement" id="sr-magic-element" style="font-size:12px">
                <option value="">—</option>
                ${elementOptions}
              </select>
            </label>
          </div>
          <label style="display:flex;align-items:center;gap:6px;font-size:12px" title="Used for fooling wards (Masking metamagic) and other Initiate-only effects.">
            Initiate Grade
            <input type="number" name="system.initiateGrade" value="${sys.initiateGrade ?? 0}" min="0" style="width:50px;font-size:12px"/>
          </label>
        </div>
      </div>`;

    const astralMode = sys.astralMode ?? '';
    const astralModes = [
      { label: 'Physical Plane', value: 'physical', title: 'Active on the physical plane only.',              show: true        },
      { label: 'Dual Natured',   value: 'dual',     title: 'Perceives both planes simultaneously.',          show: canPerceive },
      { label: 'Astral Plane',   value: 'astral',   title: 'Astrally projected — physical body is vulnerable.', show: canProject },
    ];
    const astralModeButtons = astralModes
      .filter(m => m.show)
      .map(m =>
        `<button type="button" class="btn-add${astralMode === m.value ? ' sr-astral-active' : ''}"
          data-action="setAstralMode" data-mode="${m.value}" title="${m.title}"
          style="width:auto;margin:0">${m.label}</button>`
      ).join('');

    const isConjurer = magicType === 'Conjurer';
    const isSorcerer = magicType === 'Sorcerer';
    const isAdept    = magicType === 'Adept';

    const _spellRow = s => `
      <div class="item-row" data-item-id="${s.id}">
        <span class="item-name">${s.name}</span>
        <span class="item-cell">${s.system.category || '—'}</span>
        <span class="item-cell">${s.system.type || '—'}</span>
        <span class="item-cell">${s.system.range || '—'}</span>
        <span class="item-cell">${s.system.target || '—'}</span>
        <span class="item-cell">${s.system.drain || '—'}</span>
        <span class="item-cell">
          <button type="button" class="btn-xs" data-action="rollSpell" data-item-id="${s.id}">Cast</button>
        </span>
        ${this._itemControls(s.id, false)}
      </div>`;

    // Spells have no damage code (power = Force, level chosen at cast); only the drain code is required.
    const completeSpells   = spells.filter(s => (s.system.drain ?? '') !== '');
    const incompleteSpells = spells.filter(s => (s.system.drain ?? '') === '');

    const sRows = completeSpells.length ? completeSpells.map(_spellRow).join('') : '<p class="empty-list">No spells.</p>';
    const incompleteSpellRows = incompleteSpells.map(_spellRow).join('');

    const summonings  = actor.items.filter(i => i.type === 'summoning');
    const summonRows  = summonings.length ? summonings.map(s => `
      <div class="item-row" data-item-id="${s.id}">
        <span class="item-name">${s.name}</span>
        <span class="item-cell" style="color:var(--sr-muted);font-size:11px">${s.system.spiritType?.replace(/_/g, ' ') || '—'}</span>
        <span class="item-cell">
          <button type="button" class="btn-xs" data-action="summonSpirit" data-item-id="${s.id}">Summon</button>
        </span>
        ${this._itemControls(s.id, false)}
      </div>`).join('') : '<p class="empty-list">No conjuring entries.</p>';

    return `<div class="tab ${this._activeTab === 'magic' ? 'active' : ''}" data-tab="magic" style="overflow-y:auto">
      ${magicIdentityBlock}
      ${SR3EInitiation.html(actor)}
      <div style="margin-bottom:10px">
        <div style="font-size:11px;color:var(--sr-muted);margin-bottom:6px;text-transform:uppercase;letter-spacing:0.05em">Astral</div>
        <div style="display:flex;gap:4px;align-items:center">
          ${astralModeButtons}
          <div style="margin-left:auto;display:flex;gap:4px">
            <button type="button" class="btn-add sr-btn-danger" data-action="rollAstralCombat"
                    style="width:auto;margin:0">Astral Combat</button>
            <button type="button" class="btn-add" data-action="rollAssensing"
                    style="width:auto;margin:0;border-style:solid;border-color:var(--sr-accent);color:var(--sr-accent)">Assensing</button>
            <button type="button" class="btn-add" data-action="castWard"
                    style="width:auto;margin:0;border-style:solid;border-color:var(--sr-border-hi);color:var(--sr-border-hi)">🛡 Cast Ward</button>
          </div>
        </div>
        ${astralMode === 'astral' ? `
        <div class="sr-astral-away" style="display:flex;align-items:center;gap:6px;font-size:12px;margin-top:6px">
          <span>${AstralProjection.hourText(sys.attributes?.essence?.value ?? 6, sys.astralHours ?? 0)}</span>
          <button type="button" class="btn-xs" data-action="astralHour" data-delta="1">+1 h</button>
          <button type="button" class="btn-xs" data-action="astralHour" data-delta="-1">−1 h</button>
        </div>
        <div style="font-size:11px;color:var(--sr-muted);margin-top:4px">${AstralProjection.movementText(AstralProjection.movement({
          intelligence: sys.attributes?.intelligence?.value ?? 0,
          magic: game.sr3e.SR3EActor.magicAttribute(sys.attributes ?? {}),
        }))}</div>` : ''}
        ${tradition === 'Shamanic' || sys.domain ? `
        <label style="display:flex;align-items:center;gap:6px;font-size:12px;margin-top:6px"
               title="Summon nature spirits only in their domain; leaving it cancels their services (SR3 p.184).">
          Current domain
          <select name="system.domain" style="font-size:12px">
            <option value="">—</option>
            ${SpiritDomains.list().map(d => `<option value="${d.domain}" ${sys.domain === d.domain ? 'selected' : ''}>${d.domain} — ${d.label}${d.hint ? ` (${d.hint})` : ''}</option>`).join('')}
          </select>
        </label>` : ''}
        <label style="display:flex;align-items:center;gap:6px;font-size:12px;margin-top:6px"
               title="A dual being's natural armor, e.g. a critter's Armor power. It reduces the Power of astral damage (SR3 p.175). Worn armor never counts, and a troll's dermal armor is already in its Body.">
          Natural armor (astral)
          <input type="number" name="system.naturalArmor" value="${sys.naturalArmor ?? 0}" min="0" style="width:50px;font-size:12px"/>
        </label>
        <label style="display:flex;align-items:center;gap:6px;font-size:12px;margin-top:4px"
               title="A dual-natured critter is always perceiving, and takes no +2 on mundane tasks for it (SR3 p.260).">
          <input type="checkbox" name="system.dualNatured" ${sys.dualNatured ? 'checked' : ''}/>
          Dual-natured by nature (no +2 while perceiving)
        </label>
      </div>
      ${isAdept ? (() => {
        const powers  = actor.items.filter(i => i.type === 'adeptpower')
          .sort((a, b) => a.name.localeCompare(b.name));
        const geasa   = actor.system.powerGeasa ?? [];
        const ppUsed  = Math.round(powers.reduce((sum, p) => sum + AdeptGeasa.powerCost(p.system, geasa), 0) * 100) / 100;
        // Magic, plus any Power Points bought with Good Karma (20 each, SR3 p.168).
        const ppBought = actor.system.powerPointsBought ?? 0;
        const ppForgone = actor.system.powerPointsForgone ?? 0;
        const ppTotal  = AdeptGeasa.powerPoints({
          magic:  actor.system.attributes?.magic?.value ?? 0,
          bought: ppBought, forgone: ppForgone,
          broken: AdeptGeasa.brokenPoints(geasa, actor.system.attributes?.magic?.base ?? 0),
        });
        const ppOver   = ppUsed > ppTotal;
        const boostState = actor.system.derived?.attributeBoost ?? {};
        const pwRows  = powers.length ? powers.map(p => {
          const lvl      = p.system.hasLevels ? (p.system.level ?? 1) : '—';
          const cost     = p.system.powerCost ?? 0;
          const totalCost = AdeptGeasa.powerCost(p.system, geasa);
          const geas      = AdeptGeasa.find(geasa, p.system.geasId);
          const geasNote  = !geas ? '' : ` <span class="sr-bd-note"${geas.broken ? ' style="color:var(--sr-red)"' : ''}
              title="${(geas.note || '').replace(/"/g, '&quot;')} (MitS p.33)">⛓ ${Geasa.label(geas.kind)}${geas.broken ? ' broken — off' : ''}</span>`;

          // Attribute Boost is the only ACTIVATED power the system implements (SR3 p.168).
          // It gets a trigger; everything else is passive or GM-adjudicated and gets none.
          const kind = game.sr3e?.SR3E?.adeptPowerKind?.(p.name) ?? 'other';
          const target = kind === 'attributeBoost'
            ? game.sr3e?.SR3E?.attributeBoostTarget?.(p.name) : null;
          const live   = target ? boostState[target] : null;
          const geasBtn = `
            <button type="button" class="sr-boost-btn" data-sr-init="geasPower" data-item-id="${p.id}"
                    title="Geas on this power (MitS p.33): voluntary geasa cost 75 %">⛓</button>`;
          const boostBtn = kind !== 'attributeBoost' ? '' : `
            <button type="button" class="sr-boost-btn" data-action="attributeBoost"
                    data-item-id="${p.id}"
                    title="Magic Test to activate (SR3 p.168)">${live ? `⚡ ${live.turns}T` : '⚡'}</button>`;

          return `
          <div class="item-row" data-item-id="${p.id}">
            <span class="item-name">${p.name}${live
              ? ` <span class="sr-bd-note">+${live.applied} for ${live.turns} turn${live.turns !== 1 ? 's' : ''} · drain ${live.drainTN}${live.drainLevel}</span>`
              : ''}${geasNote}</span>
            <span class="item-cell">${cost}</span>
            <span class="item-cell">${lvl}</span>
            <span class="item-cell">${totalCost}</span>
            ${boostBtn}${geasBtn}
            ${this._itemControls(p.id, false)}
          </div>`;
        }).join('') : '<p class="empty-list">No adept powers.</p>';

        // Improved Reflexes cannot combine with technological or magical Reaction/Initiative
        // gains (SR3 p.169). The derived data picks the better package; say so, or the
        // character sheet just shows a number smaller than the sum of its parts.
        const rx = actor.system.derived?.reflex;
        const reflexWarn = rx?.conflict ? `
        <div class="sr-alert sr-alert--danger" style="margin-bottom:6px">
          ⚠ <strong>Improved Reflexes does not stack</strong> with technological or other
          magical Reaction/Initiative increases (SR3 p.169). Applying the
          ${rx.source === 'adept' ? 'adept' : 'cyberware'} package
          (+${rx.rea} Reaction, +${rx.initDice} Initiative dice); ignoring
          +${rx.dropped?.rea ?? 0} / +${rx.dropped?.initDice ?? 0} from the other.
        </div>` : '';
        /* Powers whose level exceeds Magic (SR3 p.168), and powers whose rule the system
         * states but cannot resolve. Both are reported, never enforced — the same treatment
         * as the Power Point budget above, and for the same reason: clamping would silently
         * rewrite a sheet the GM built. */
        const over = actor.system.derived?.overLevelledPowers ?? [];
        const overWarn = over.length ? `
        <div class="sr-alert sr-alert--danger" style="margin-bottom:6px">
          ⚠ <strong>Above Magic:</strong> ${over.map(o => `${o.name} (level ${o.level})`).join(', ')}.
          An adept cannot have more levels in a power than their Magic Attribute (SR3 p.168).
        </div>` : '';

        const notes = actor.system.derived?.adeptNotes ?? [];
        const noteList = notes.length ? `
        <div style="margin-bottom:8px;padding:6px 8px;background:var(--sr-surface);
                    border:1px solid var(--sr-border);border-radius:var(--r);font-size:11px">
          <div style="font-weight:600;color:var(--sr-muted);margin-bottom:3px">
            Applied by the GM — the system states these but cannot resolve them
          </div>
          ${notes.map(n => `<div style="margin-top:2px"><strong>${n.label}</strong> — ${n.note}</div>`).join('')}
        </div>` : '';

        return `
        ${reflexWarn}${overWarn}${noteList}
        <div style="display:flex;align-items:center;gap:16px;margin-bottom:8px">
          <h3 class="section-hdr" style="margin:0">Adept Powers</h3>
          <span style="font-size:12px;color:${ppOver ? 'var(--sr-red)' : 'var(--sr-muted)'}">
            Power Points: <strong>${ppUsed} / ${ppTotal}</strong>${ppBought ? ` <span title="${ppBought} bought with Good Karma (SR3 p.168)">(${ppBought} bought)</span>` : ''}${ppForgone ? ` <span title="Techniques taken instead of Power Points (MitS p.24)">(${ppForgone} traded)</span>` : ''}
          </span>
        </div>
        ${ppOver ? `<div class="sr-alert sr-alert--danger" style="margin-bottom:6px">⚠ Power points exceed Magic${ppBought ? ' plus those bought' : ' rating'}</div>` : ''}
        <div class="list-header">
          <span>Power</span><span>Cost/Lvl</span><span>Level</span><span>Total</span><span></span>
        </div>
        ${pwRows}
        <button type="button" class="btn-add" data-action="itemCreate" data-type="adeptpower">+ Add Power</button>`;
      })() : ''}
      ${MagicalPower.showsSkills(magicType, actor.items) ? `
      ${SR3ESpellLearning.panelHtml(actor, magicType)}
      ${!isConjurer ? `
      <div style="display:flex;align-items:center;gap:16px;margin-bottom:8px">
        <h3 class="section-hdr" style="margin:0">Sorcery</h3>
        <span style="font-size:12px;color:var(--sr-muted)">
          Spell Pool: <strong>${mpAvail} / ${mpTotal}</strong>
        </span>
      </div>
      <div class="list-header">
        <span>Spell</span><span>Category</span><span>Type</span><span>Range</span>
        <span>Target</span><span>Drain</span><span>Cast</span><span></span>
      </div>
      ${sRows}
      ${incompleteSpells.length ? `
        <h3 class="section-hdr" style="margin-top:1rem;color:var(--sr-amber)">Incomplete (missing drain formula)</h3>
        <div class="list-header">
          <span>Spell</span><span>Category</span><span>Type</span><span>Range</span>
          <span>Target</span><span>Drain</span><span>Cast</span><span></span>
        </div>
        ${incompleteSpellRows}
      ` : ''}
      <div style="display:flex;gap:6px;margin-top:4px">
        <button type="button" class="btn-add" data-action="itemCreate" data-type="spell">+ Add Spell</button>
        <button type="button" class="btn-add" data-action="dispelSpell">✦ Dispel Spell</button>
        <button type="button" class="btn-add" data-action="castSeveral" title="Several spells with one Complex Action — SR3 p.181">🔮 Cast several</button>
        <button type="button" class="btn-add" data-action="ritualSorcery" title="A team casts one spell over hours — MitS pp.34-38">🕯 Ritual sorcery</button>
        <button type="button" class="btn-add" data-action="spellDefense" title="Declare Spell Defense and who it protects — SR3 p.183">🛡 Spell Defense</button>
      </div>
      ${this._sustainedBlock(actor)}
      ${SR3EFoci.blockHtml(actor)}
      ${SR3EConjuring.spiritsHtml(actor)}
      ` : ''}
      ${!isSorcerer ? `
      <h3 class="section-hdr" style="margin-top:1.2rem">Conjuring</h3>
      <div class="list-header">
        <span>Name</span><span>Spirit Type</span><span>Summon</span><span></span>
      </div>
      ${summonRows}
      <div style="display:flex;gap:6px;margin-top:4px">
        <button type="button" class="btn-add" data-action="itemCreate" data-type="summoning">+ Add Conjuring</button>
        <button type="button" class="btn-add" data-action="banishSpirit">🌀 Banish Spirit</button>
        <button type="button" class="btn-add" data-action="controlSpirit" title="Contest control of a spirit — SR3 p.189">🌀 Control a Spirit</button>
      </div>
      ` : ''}
      ` : ''}
      ${this._magicNotesCard(magicType, magicTotem, magicElement, magicStem)}
    </div>`;
  }

  _magicNotesCard(magicType, totem, element, stem = '') {
    let entry = null;
    let label = '';

    if (totem) {
      entry = SR3E.magicLoaData[totem] ?? SR3E.magicTotemData[totem] ?? null;
      label = totem;
    } else if (magicType === 'Wu Fa' && WuFa.stemName(stem)) {
      const st = WuFa.stemName(stem);
      entry = { environment: 'Anywhere', advantages: `Casts ${WuFa.STEMS[st].category.toLowerCase()} spells and conjures ${WuFa.STEMS[st].spirit}.`,
        disadvantages: 'Cannot cast other spell categories or conjure other spirits; cannot summon or control elementals (MitS p.19).' };
      label = `${st} Wu Fa`;
    } else if (magicType === 'Elementalist' && element) {
      entry = SR3E.magicElementData[element] ?? null;
      label = `${element} Elementalist`;
    }

    if (!entry) return '';

    return `
      <div style="margin-top:1.2rem;padding:10px 12px;background:var(--sr-surface);border:1px solid var(--sr-border);border-radius:var(--r);font-size:12px">
        <div style="font-size:11px;color:var(--sr-muted);text-transform:uppercase;letter-spacing:0.05em;margin-bottom:6px">${label}</div>
        <div style="color:var(--sr-dim);margin-bottom:4px"><span style="color:var(--sr-muted)">Environment: </span>${entry.environment}</div>
        <div style="color:var(--sr-green);margin-bottom:4px"><span style="color:var(--sr-muted)">Advantages: </span>${entry.advantages}</div>
        <div style="color:var(--sr-red)"><span style="color:var(--sr-muted)">Disadvantages: </span>${entry.disadvantages}</div>
      </div>`;
  }

  _tabContacts(actor) {
    const companion = game.sr3e?.SR3ESourceBooks?.optionalRuleAllowed?.('comp') ?? true;   // TODO 431 — the Companion's upkeep and enemies
    const contacts = actor.items.filter(i => i.type === 'contact').sort((a, b) => a.name.localeCompare(b.name));

    const rows = contacts.length ? contacts.map(c => {
      const level      = ContactLevels.clamp(c.system.level);
      const archetype  = c.system.archetype || '—';
      const dots = (val, max = 3) => Array.from({ length: max }, (_, i) =>
        `<span style="display:inline-block;width:9px;height:9px;border-radius:50%;margin:0 1px;background:${i < val ? 'var(--sr-gold,#c8a040)' : 'var(--sr-border)'};"></span>`
      ).join('');
      /* ⚠ The 📖 opens the LINKED STAT BLOCK, and is only shown when one is linked. The
       * pack ships 62 statted archetypes that nothing pointed at until TODO 83; without an
       * affordance here the link is invisible and nobody would ever set it. */
      const linked = c.system.archetypeUuid
        ? `<i class="fas fa-book-open rollable" data-action="openArchetype" data-item-id="${c.id}"
              title="Open the archetype's stat block" style="margin-right:6px"></i>`
        : '';
      /* Meet the contact · TODO 262 — GM only, once the contact points at a statted archetype. The face shows to
       * everyone once the GM has met them (the contact's own picture); a click opens the NPC for whoever may see it. */
      const meet = game.user.isGM && c.system.archetypeUuid
        ? `<i class="fas fa-dice rollable" data-action="meetContact" data-item-id="${c.id}"
              title="Meet the contact — a name and a face from the archetype" style="margin-right:6px"></i>`
        : '';
      const face = c.system.npcUuid && !String(c.img ?? '').startsWith('icons/')
        ? `<img src="${c.img}" data-action="openContactNpc" data-item-id="${c.id}" title="Open the NPC"
              style="width:24px;height:24px;border-radius:50%;object-fit:cover;vertical-align:middle;margin-right:6px;cursor:pointer;border:none"/>`
        : '';
      return `
        <div class="item-row" data-item-id="${c.id}">
          <span class="item-name">${face}${c.name}</span>
          <span class="item-cell" style="font-size:11px;color:var(--sr-muted)">
            ${meet}${linked}<span data-action="linkArchetype" data-item-id="${c.id}"
              style="cursor:pointer;text-decoration:underline dotted"
              title="Link this contact to a statted archetype">${archetype}</span>
          </span>
          <span class="item-cell" title="${ContactLevels.summary(level)}">${dots(level)}</span>
          ${this._itemControls(c.id, false)}
        </div>`;
    }).join('') : '<p class="empty-list">No contacts. Add some below.</p>';

    return `<div class="tab ${this._activeTab === 'contacts' ? 'active' : ''}" data-tab="contacts" style="overflow-y:auto">
      <h3 class="section-hdr">Contacts</h3>
      <div class="list-header">
        <span>Name</span>
        <span>Archetype</span>
        <span>Level</span>
        <span></span>
      </div>
      ${rows}
      <button type="button" class="btn-add" data-action="itemCreate" data-type="contact">+ Add Contact</button>
      ${companion ? game.sr3e.SR3EContactRules?.upkeepSummaryHtml?.(actor) ?? '' : ''}
      ${companion ? game.sr3e.SR3EContactRules?.enemiesHtml?.(actor) ?? '' : ''}
    </div>`;
  }

  _tabVehicles(actor) {
    const vehicles = game.actors?.filter(a =>
      a.type === 'vehicle' && a.system?.driverActorId === actor.id
    ) ?? [];

    const statKeys = [
      ['handling', 'Hand'],
      ['speed',    'Spd'],
      ['body',     'Body'],
      ['armor',    'Arm'],
      ['pilot',    'Pilot'],
      ['sensor',   'Sens'],
    ];

    const rows = vehicles.map(vActor => {
      const actorId = vActor.id;
      const attr    = vActor.system?.attributes ?? {};

      const statsHtml = statKeys.map(([key, label]) => `
        <span class="sr-veh-stat">
          <span class="sr-veh-stat-label">${label}</span>
          <span class="sr-veh-stat-val">${attr[key]?.base ?? 0}</span>
        </span>`).join('');

      const mode       = vActor.system?.controlMode ?? '';
      const vcrActive  = mode === 'vcr';
      const rcdActive  = mode === 'rcd';
      const autoActive = !vcrActive && !rcdActive;

      return `
        <div class="sr-veh-row">
          <button type="button" class="sr-veh-name-btn" data-action="openVehicle" data-actor-id="${actorId}"
                  title="Open vehicle sheet">${vActor.name}</button>
          <div class="sr-veh-stats">${statsHtml}</div>
          <div class="sr-veh-modes">
            <button type="button" class="sr-veh-mode-btn${vcrActive ? ' sr-veh-vcr-active' : ''}"
                    data-action="toggleVehicleMode" data-actor-id="${actorId}" data-mode="vcr"
                    title="${vcrActive ? 'Jumped in — the primary drone (SR3 p.154)' : 'Jump in: make this the primary drone'}">${vcrActive ? '★ VCR' : 'VCR'}</button>
            <button type="button" class="sr-veh-mode-btn${rcdActive ? ' sr-veh-rcd-active' : ''}"
                    data-action="toggleVehicleMode" data-actor-id="${actorId}" data-mode="rcd">RCD</button>
            <button type="button" class="sr-veh-mode-btn${autoActive ? ' sr-veh-auto-active' : ''}"
                    data-action="toggleVehicleMode" data-actor-id="${actorId}" data-mode="auto"
                    title="Autopilot — the vehicle runs on its own Pilot rating, and ${foundry.utils.escapeHTML(actor.name)} stops being its pilot, so it leaves this list">Auto</button>
            <button type="button" class="sr-veh-mode-btn"
                    data-action="unlinkVehicle" data-actor-id="${actorId}"
                    title="Remove this vehicle from ${foundry.utils.escapeHTML(actor.name)}. The vehicle itself is not deleted — add it back with + Add Vehicle">✕</button>
          </div>
        </div>`;
    }).join('');

    return `<div class="tab ${this._activeTab === 'vehicles' ? 'active' : ''}" data-tab="vehicles" style="overflow-y:auto">
      ${vehicles.length === 0
        ? '<p class="empty-list">No assigned vehicles. Set pilot on the vehicle sheet.</p>'
        : `<div class="sr-veh-header">
            <span>Vehicle</span><span>Stats</span><span class="col-sm">Mode</span>
           </div>${rows}`}
      <div style="display:flex;gap:8px;margin-top:8px">
        <button type="button" class="btn-add" data-action="createLinkVehicle">+ Add Vehicle</button>
      </div>
      ${SR3EDroneNetwork.panel(actor)}
    </div>`;
  }

  _tabStored(actor) {
    const WEAPON_TYPES = new Set(['firearm', 'melee', 'projectile', 'thrown']);
    const CYBER_TYPES  = new Set(['cyberware', 'bioware', 'cyberdeck', 'program']);

    const stored  = actor.items.filter(i => i.getFlag('The2ndChumming3e', 'stored'));
    const weapons = stored.filter(i => WEAPON_TYPES.has(i.type));
    const armors  = stored.filter(i => i.type === 'armor');
    const gear    = stored.filter(i => i.type === 'gear' || i.type === 'ammunition');
    const cyber   = stored.filter(i => CYBER_TYPES.has(i.type));

    const _storeControls = id => `<div class="item-controls">
      <i class="fas fa-home" data-action="toggleStored" data-item-id="${id}"
         style="color:var(--sr-gold)" title="Remove from storage"></i>
      <i class="fas fa-edit" data-action="itemEdit"   data-item-id="${id}" title="Edit"></i>
      <i class="fas fa-trash" data-action="itemDelete" data-item-id="${id}" title="Delete"></i>
    </div>`;

    const wRows = weapons.map(i => `
      <div class="item-row" data-item-id="${i.id}">
        <span class="item-name">${i.name}</span>
        <span class="item-cell" style="color:var(--sr-muted);font-size:11px">${i.type}</span>
        <span class="item-cell col-xs">${i.system.damage || '—'}</span>
        ${_storeControls(i.id)}
      </div>`).join('');

    const aRows = armors.map(i => `
      <div class="item-row" data-item-id="${i.id}">
        <span class="item-name">${i.name}</span>
        <span class="item-cell" style="color:var(--sr-muted);font-size:11px">armor</span>
        <span class="item-cell">${i.system.ballistic ?? 0}B / ${i.system.impact ?? 0}I</span>
        ${_storeControls(i.id)}
      </div>`).join('');

    const gRows = gear.map(i => `
      <div class="item-row" data-item-id="${i.id}">
        <span class="item-name">${displayName(i)}</span>
        <span class="item-cell" style="color:var(--sr-muted);font-size:11px">${i.type}</span>
        <span class="item-cell"></span>
        ${_storeControls(i.id)}
      </div>`).join('');

    const cRows = cyber.map(i => `
      <div class="item-row" data-item-id="${i.id}">
        <span class="item-name">${i.name}</span>
        <span class="item-cell" style="color:var(--sr-muted);font-size:11px">${i.type}</span>
        <span class="item-cell">${itemRating(i) ? `Rtg ${itemRating(i)}` : '—'}</span>
        ${_storeControls(i.id)}
      </div>`).join('');

    const sections = [
      weapons.length ? `
        <h3 class="section-hdr">Weapons</h3>
        <div class="list-header"><span>Name</span><span>Type</span><span class="col-xs" title="Damage">Dam.</span><span></span></div>
        ${wRows}` : '',
      armors.length ? `
        <h3 class="section-hdr" style="margin-top:0.8rem">Armor</h3>
        <div class="list-header"><span>Name</span><span>Type</span><span>Protection</span><span></span></div>
        ${aRows}` : '',
      gear.length ? `
        <h3 class="section-hdr" style="margin-top:0.8rem">Gear &amp; Ammunition</h3>
        <div class="list-header"><span>Name</span><span>Type</span><span></span><span></span></div>
        ${gRows}` : '',
      cyber.length ? `
        <h3 class="section-hdr" style="margin-top:0.8rem">Cyber &amp; Tech</h3>
        <div class="list-header"><span>Name</span><span>Type</span><span>Rating</span><span></span></div>
        ${cRows}` : '',
    ].filter(Boolean).join('');

    return `<div class="tab ${this._activeTab === 'stored' ? 'active' : ''}" data-tab="stored" style="overflow-y:auto">
      ${stored.length === 0
        ? `<p class="empty-list">Nothing in storage. Click the <i class="fas fa-home"></i> icon on any item to store it.</p>`
        : sections}
    </div>`;
  }

  _tabBio(sys) {
    /* Professional Rating · TODO 83 — how capable an NPC archetype is. All 62 Little Black
     * Book contacts carry one; a player character does not.
     *
     * ⚠ **Shown when it is set, or to a GM.** Hiding it at 0 keeps a meaningless "PR 0" off
     * every player's sheet, but hiding it from the GM would leave no way to SET it in the
     * first place — so the two conditions are both needed, not alternatives. */
    const pr = sys.professionalRating ?? 0;
    const prField = (pr > 0 || game.user.isGM)
      ? this._inlineField('Professional Rating', 'system.professionalRating', pr, 'number', 55)
      : '';

    /* Book / Page · TODO 117 — where a shipped archetype comes from (every Little Black Book
     * contact carries one). Same rule as PR: shown when set, or to a GM who may need to set it. */
    const karmaFields = game.sr3e.SR3EActor.hasGoodKarma(this.actor);

    const bpShown = BookPage.format(sys.bookPage);
    const bpField = (sys.bookPage || game.user.isGM)
      ? `${this._inlineField('Book / Page', 'system.bookPage', sys.bookPage ?? '', 'text', 90)}`
        + (bpShown ? `<span class="sr-bookpage" style="align-self:flex-end">${bpShown}</span>` : '')
      : '';

    return `<div class="tab ${this._activeTab === 'bio' ? 'active' : ''}" data-tab="bio" style="overflow-y:auto">
      <h3 class="section-hdr">Personal Information</h3>
      <div class="bio-fields">
        ${this._speciesField(sys.metatype)}
        ${this._inlineField('Age', 'system.age', sys.age, 'text', 60)}
        ${this._inlineField('Gender', 'system.gender', sys.gender, 'text', 70)}
        ${this._inlineField('Height', 'system.height', sys.height, 'text', 80)}
        ${this._inlineField('Weight', 'system.weight', sys.weight, 'text', 80)}
        ${this._inlineField('Ethnicity', 'system.ethnicity', sys.ethnicity, 'text', 120)}
        ${prField}
        ${bpField}
      </div>
      
      <h3 class="section-hdr" style="margin-top:1rem">Resources</h3>
      <div class="bio-fields">
        ${this._inlineField('Nuyen (¥)', 'system.nuyen', sys.nuyen, 'number', 100)}
        ${this.actor.type !== 'character' ? '' : `<label title="SR3 p.238: a permit needs a valid SIN">SIN
          <select name="system.sin">${[['', 'Not recorded'], ['real', 'Real'], ['criminal', 'Criminal'], ['sinless', 'SINless']]
            .map(([k, l]) => `<option value="${k}"${(sys.sin ?? '') === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label>`}
        <button type="button" class="btn-sm" data-action="adjustFunds" style="align-self:flex-end"
                title="Add or take away an amount, or give nuyen to another character — each leaves a line in the 📒 Ledger (TODO 192)">± Funds…</button>
        ${/* ⚠ Only for an actor that HAS Good and Total Karma — an NPC has neither (TODO 83), and on the
            * shared sheet its boxes, Award and Spend wrote fields the data model drops (Karma audit,
            * 2026-10-25). */ ''}
        ${karmaFields ? `${this._inlineField('Good Karma', 'system.karma', sys.karma, 'number', 80)}
        ${this._inlineField('Total Karma', 'system.totalKarma', sys.totalKarma, 'number', 80)}` : ''}
        ${/* The Karma Pool beside Good and Total Karma (the maintainer, 2026-10-25 — it could not be found here).
            * Read-only and UNNAMED, so it never reaches the sheet's submit; it is typed, spent and refreshed on the
            * Attributes tab, where the link goes. TODO 267. */ ''}
        ${game.sr3e.SR3EActor.hasKarmaPool(this.actor)
          ? `<span style="display:inline-flex;align-items:flex-end;gap:6px"${/* one flex item, so the link never wraps away from the box */ ''}>
            <label class="inline-field sr-karma-pool-summary" title="Left / size. Typed and refreshed on the Attributes tab (SR3 p.246).">Karma Pool
              <input type="text" value="${(sys.derived?.availableKarmaPool ?? sys.karmaPool ?? 0)} / ${sys.karmaPool ?? 0}" style="width:60px" readonly disabled/>
            </label>
            <a data-action="switchTab" data-tab="attributes" style="font-size:11px;cursor:pointer;color:var(--sr-accent);white-space:nowrap;padding-bottom:4px"
               title="Open the Attributes tab — the Karma Pool's boxes and the GM's 🍀 Refresh">→ Attributes</a>
          </span>`
          : ''}
        ${karmaFields && game.user.isGM && game.sr3e.SR3EQuery.isPlayerCharacter(this.actor)
          ? this._karmaPoolNotice(sys) : ''}
        ${/* ⚠ The Award button is registered in DEFAULT_OPTIONS.actions but was NEVER RENDERED
            * — the only two references to `awardKarma` in the codebase were that registration
            * and the dialog's own title, so the handler was unreachable and Session Rewards
            * (which wrote to the wrong field) was the only way to award anything. TODO 81.
            *
            * ⚠ GM-only, matching Session Rewards: it writes Good Karma, Total Karma and the Pool.
            * The fields beside it are the GM's to type in too (TODO 218). */ ''}
        ${karmaFields && game.user.isGM
          ? `<button type="button" class="btn-sm" data-action="awardKarma" style="align-self:flex-end">Award Karma…</button>`
          : ''}
        ${karmaFields
          ? '<button type="button" class="btn-sm" data-action="spendKarmaCalculator" style="align-self:flex-end">Spend Karma…</button>'
          : ''}
        ${/* ✋ Hand of God (SR3 p.248, TODO 267) — the owner's to call at the moment of death, the GM's to allow. */ ''}
        ${karmaFields
          ? `<button type="button" class="btn-sm" data-action="handOfGod" style="align-self:flex-end"
               title="Hand of God (SR3 p.248, optional): burn ALL Good Karma and the whole Karma Pool at once to escape certain death. Once, ever.">✋ Hand of God…${sys.handOfGodUsed ? ' (used)' : ''}</button>`
          : ''}
        <button type="button" class="btn-sm" data-action="buildModded" style="align-self:flex-end"
          title="Pick a gun, armour, cyberware or vehicle and its mods, see the whole price, then buy it as one purchase or add it without paying (TODO 283).">🔧 Buy modded…</button>
      </div>
      ${this._ledgerTable(this.actor)}

      <h3 class="section-hdr" style="margin-top:1rem">Reputation</h3>
      <div class="rep-grid">
        ${this._inlineField('Street Cred', 'system.streetCred', sys.streetCred, 'number', 55)}
        ${this._inlineField('Notoriety', 'system.notoriety', sys.notoriety, 'number', 55)}
        ${this._inlineField('Reputation', 'system.reputation', sys.reputation, 'number', 55)}
      </div>
      
      <h3 class="section-hdr" style="margin-top:1rem">Notes</h3>
      ${this._bioField('Background', 'system.biography', sys.biography, 'No background set.')}
      ${this._bioField('Notes', 'system.notes', sys.notes, 'No notes.')}
    </div>`;
  }

  /** GM, a player character: a Karma Pool above what Total Karma gives, with an offer to set it (TODO 217). */
  _karmaPoolNotice(sys) {
    const x = game.sr3e.SR3EActor.karmaPoolExcess(sys);
    if (!x) return '';
    return `<div class="sr-karma-pool-excess" style="flex-basis:100%;font-size:11px;color:var(--sr-amber)">
      Karma Pool ${x.pool} is more than the ${x.expected} a Total Karma of ${x.total} gives (SR3 p.244, p.246).
      Check Total Karma first.
      <button type="button" class="btn-sm" data-action="correctKarmaPool">Set Pool to ${x.expected}…</button>
    </div>`;
  }

  /**
   * The karma / nuyen ledger · TODO 79 — what was earned and spent, and why.
   *
   * ⚠ **A record, not a gate.** The numbers above it stay editable; an unexplained edit simply
   * lands here with an empty reason. Everyone who can see the sheet can read it (it is their own
   * history), and `_preUpdate` is what stops a player rewriting it.
   * ⚠ **Two views** (TODO 153): the Bio tab shows the latest `BIO_LEDGER_ROWS` and links to the
   * 📒 Ledger tab, which shows every entry with from → to, who, and the GM's ✕. The whole array is
   * on the document, capped at `Ledger.MAX_ENTRIES`, so the full view is bounded.
   * ⚠ **The ✕ is GM-only and removes history, never the totals** (`Ledger.without`, which refuses a
   * row the sheet drew before another write moved the entries).
   */
  _ledgerTable(actor, { full = false } = {}) {
    const L = game.sr3e.Ledger;
    const all = L.of(actor.system);
    if (!all.length) return full ? '<p class="sr-roll-meta" style="color:var(--sr-muted)">No karma or nuyen changes recorded yet.</p>' : '';
    const rows = L.rows(all, { limit: full ? null : SR3EActorSheet.BIO_LEDGER_ROWS });
    const gm = full && game.user.isGM;
    const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const when = ms => { const d = new Date(Number(ms) || 0);
      if (!Number.isFinite(d.getTime())) return '';
      return full ? d.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
        : d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); };
    const UNDO_TIP = {
      purchase:  'GM: undo this purchase — refund the Karma or nuyen and put back what it bought (TODO 212)',
      award:     'GM: undo this award — take back the Good Karma, Total Karma, Karma Pool and nuyen it gave (TODO 267)',
      handOfGod: 'GM: undo the Hand of God — give back the Good Karma and Karma Pool it burned, and clear its use (TODO 267)',
    };
    const colour = d => (Number(d) < 0 ? 'var(--sr-red)' : 'var(--sr-green)');
    const amount = (kind, n) => `${kind === 'nuyen' ? '¥' : ''}${Number(n || 0).toLocaleString('en-US')}`;
    const cols = full ? `92px 74px 74px 120px 1fr 80px${gm ? ' 22px' : ''}` : '52px 74px 74px 1fr';
    return `
      <h3 class="section-hdr" style="margin-top:1rem" title="Every change to Good Karma, Total Karma, Nuyen and the Karma Pool. Append-only — the totals stay editable, and an edit nothing explains reads “By hand”.">📒 Ledger</h3>
      <div class="list-header" style="grid-template-columns:${cols}">
        <span>When</span><span>What</span><span>Change</span>${full ? '<span>From → To</span>' : ''}<span>Why</span>${full ? '<span>By</span>' : ''}${gm ? '<span></span>' : ''}
      </div>
      ${rows.map(({ entry: e, idx }) => `
        <div class="item-row sr-ledger-row" style="grid-template-columns:${cols}">
          <span style="font-size:10px;color:var(--sr-muted)">${esc(when(e.when))}</span>
          <span style="font-size:11px">${esc(L.specForKind(e.kind)?.label ?? e.kind)}</span>
          <span style="font-size:11px;color:${colour(e.delta)}">${esc(L.formatDelta(e.kind, e.delta))}</span>
          ${full ? `<span style="font-size:11px;color:var(--sr-muted)">${esc(amount(e.kind, e.from))} → ${esc(amount(e.kind, e.to))}</span>` : ''}
          <span style="font-size:11px;color:var(--sr-muted)" title="${esc(e.by ? `by ${e.by}` : '')}">${esc(L.why(e))}${e.reverted ? ' <em>(undone)</em>' : ''}${
            game.user.isGM && L.undoable(e)
              ? ` <button type="button" class="btn-xs" data-action="undoKarmaSpend" data-when="${e.when}" data-kind="${esc(e.kind)}" title="${UNDO_TIP[L.undoKind(e)] ?? UNDO_TIP.purchase}">↺</button>`
              : ''}</span>
          ${full ? `<span style="font-size:11px;color:var(--sr-muted)">${esc(e.by || '—')}</span>` : ''}
          ${gm ? `<button type="button" class="btn-xs" data-action="deleteLedgerEntry" data-idx="${idx}" data-entry="${esc(JSON.stringify(e))}"
                   title="GM: remove this entry from the history. The totals are not changed.">✕</button>` : ''}
        </div>`).join('')}
      ${!full && all.length > rows.length ? `<div class="sr-roll-meta" style="font-size:10px;color:var(--sr-dim)">… and ${all.length - rows.length} older —
        <a data-action="switchTab" data-tab="ledger" style="cursor:pointer;color:var(--sr-accent)">see the 📒 Ledger tab</a></div>` : ''}`;
  }

  /** The 📒 Ledger tab · TODO 153 — every entry, with the GM's ✕. */
  _tabLedger(actor) {
    return `<div class="tab ${this._activeTab === 'ledger' ? 'active' : ''}" data-tab="ledger" style="overflow-y:auto">
      ${this._ledgerTable(actor, { full: true })}
    </div>`;
  }

  /**
   * GM ✕ on a ledger row · TODO 153. Removes the entry from the history after a confirm; the karma /
   * nuyen totals are NOT changed (say so in the dialog — a GM who wants the number back edits it).
   */
  static async _onDeleteLedgerEntry(_event, target) {
    if (!game.user.isGM) return;
    const actor = this.actor;
    const idx = Number(target.dataset.idx);
    let expected = null;
    try { expected = JSON.parse(target.dataset.entry ?? 'null'); } catch { expected = null; }
    const L = game.sr3e.Ledger;
    const next = L.without(L.of(actor.system), idx, expected);
    if (!next) { ui.notifications.warn('The ledger changed since the sheet was drawn — nothing was removed. Try again.'); return; }
    const e = expected ?? {};
    const ok = await foundry.applications.api.DialogV2.confirm({
      window: { title: `Remove a ledger entry — ${actor.name}` },
      content: `<p>Remove <strong>${L.formatDelta(e.kind, e.delta)}</strong> (${String(L.why(e)).replace(/[&<>"]/g, '')}, by ${String(e.by || '—').replace(/[&<>"]/g, '')}) from ${actor.name}'s history?</p>
        <p style="color:var(--sr-muted);font-size:11px">Only the record goes. Their ${e.kind === 'nuyen' ? 'nuyen' : 'karma'} stays as it is.</p>`,
    });
    if (!ok) return;
    await actor.update({ 'system.ledger': next });
  }

  /**
   * Rich text field: read-only enriched display (@UUID links, inline rolls) with an Edit
   * toggle revealing the textarea. Enrichment is filled in `_onRender`.
   */
  _bioField(label, name, value, emptyText) {
    return `
      <label class="bio-label">${label}</label>
      <div class="bio-rich" data-empty="${emptyText}">
        <div class="bio-display"></div>
        <textarea name="${name}" class="bio-text" style="display:none">${value ?? ''}</textarea>
        <button type="button" class="btn-sm bio-edit-toggle" style="margin-top:4px">✎ Edit</button>
      </div>`;
  }

  /**
   * Sustained spells, on the Magic tab · SR3 p.178. What is held, what it costs (+2 on every test
   * per spell held by concentration), and the Sorcery limit — shown, never enforced.
   */
  _sustainedBlock(actor) {
    const A       = game.sr3e.SR3EActor;
    const list    = actor.system.sustainedSpells ?? [];
    const tn      = A.sustainingTN(actor);
    const held    = list.filter(e => !e.focus).length;
    const limit   = A.sustainLimit(actor);   // Sorcery, or Intelligence + 1 with Focused Concentration (SRComp p.28)
    const over    = held > limit;
    const rows = list.length ? list.map(e => `
      <div class="item-row sr-sustain-row" data-sustain-id="${e.id}">
        <span class="item-name">🔒 ${e.name} <span class="sr-bd-note">F${e.force}${e.target ? ` → ${e.target}` : ''}${e.spiritHeld ? ` · 🌀 ${e.spiritHeld}` : ''}</span></span>
        <label class="item-cell" title="Held by a sustaining focus — no TN cost">
          <input type="checkbox" data-action="sustainFocus" data-sustain-id="${e.id}" ${e.focus ? 'checked' : ''}/> focus
        </label>
        <span class="item-cell">
          <button type="button" class="btn-xs" data-action="sustainCheck" data-sustain-id="${e.id}"
                  title="Took damage: Sorcery vs Force ${e.force} to keep it (p.178)">🎲 Keep</button>
          <button type="button" class="btn-xs" data-action="sustainDrop" data-sustain-id="${e.id}"
                  title="Stop sustaining — a Free Action">✕</button>
          ${e.quickened > 0 ? `<span class="sr-bd-note" title="Quickened: permanent, no TN (MitS p.77). Dispel Force ${e.quickenedTattoo ? e.quickened * 2 : e.quickened}${e.quickenedTattoo ? ' (a tattoo: twice the Karma, p.78)' : ''}.">✦ ${e.quickened}K${e.quickenedTattoo ? ' 🖋' : ''}</span> <button type="button" class="btn-xs" data-action="quickenBarrier" data-sustain-id="${e.id}" title="This spell passes an astral barrier on the physical plane: an Opposed Test, Karma against the barrier's Force (MitS p.83)">🚧 Barrier</button>`
            : game.sr3e.SR3EMetamagic?.knows(actor, 'quickening') ? `<button type="button" class="btn-xs" data-action="sustainQuicken" data-sustain-id="${e.id}" title="Quicken this spell (MitS p.77)">✦ Quicken</button>` : ''}
        </span>
      </div>`).join('') : '<p class="empty-list">Not sustaining any spells.</p>';
    return `
      <div style="display:flex;align-items:center;gap:16px;margin:1rem 0 6px">
        <h3 class="section-hdr" style="margin:0">Sustained Spells</h3>
        <span style="font-size:12px;color:${over ? 'var(--sr-amber)' : 'var(--sr-muted)'}">
          ${held} / ${limit} (${actor.system.derived?.edgeFlaw?.sustainLimitPlus != null ? 'Intelligence + 1' : 'Sorcery'})${tn ? ` · <strong>+${tn} TN</strong> on every test, Drain included — not Damage Resistance` : ''}
        </span>
      </div>
      ${over ? `<div class="sr-alert sr-alert--danger" style="margin-bottom:6px">⚠ Sustaining more spells than ${A.sustainLimitSaid(actor)} — the GM's call.</div>` : ''}
      ${rows}
      <button type="button" class="btn-add" data-action="sustainAdd">+ Sustain a spell</button>`;
  }

  _itemControls(itemId, hasRoll, rollAction = 'rollWeapon', stored = null, rollDisabled = false, reloadId = null) {
    const reloadIcon = reloadId ? `<i class="fas fa-arrows-rotate rollable" data-action="reloadWeapon" data-item-id="${reloadId}"
      title="Reload — load ammo from stock" style="cursor:pointer"></i>` : '';
    // ⏏ Unload (TODO 134) — only a gun with rounds in it, and only when rounds are counted.
    const gun = reloadId ? this.actor.items.get(reloadId) : null;
    const unloadIcon = gun?.type === 'firearm' && (gun.system.loadedRounds ?? 0) > 0
      && game.settings.get('The2ndChumming3e', 'trackAmmo')
      ? `<i class="fas fa-eject rollable" data-action="unloadWeapon" data-item-id="${reloadId}"
      title="Unload — the unfired rounds go back into stock as loose rounds" style="cursor:pointer"></i>` : '';
    const storeIcon = stored !== null ? `<i class="fas fa-home" data-action="toggleStored" data-item-id="${itemId}"
      style="color:${stored ? 'var(--sr-gold)' : 'var(--sr-dim)'}"
      title="${stored ? 'Remove from storage' : 'Put in storage'}"></i>` : '';
    const rollIcon = !hasRoll ? ''
      : rollDisabled
        ? `<i class="fas fa-dice-d6" style="opacity:0.25;cursor:not-allowed;text-decoration:line-through" title="Out of ammo — reload / restock"></i>`
        : `<i class="fas fa-dice-d6 rollable" data-action="${rollAction}" data-item-id="${itemId}" title="Shift+Click to use Real Dice"></i>`;
    // Order: ready, reload, unload, dice, edit, house (store), trash
    return `<div class="item-controls">
      ${this._readyIcon(itemId)}
      ${reloadIcon}
      ${unloadIcon}
      ${rollIcon}
      <i class="fas fa-edit" data-action="itemEdit" data-item-id="${itemId}" title="Edit"></i>
      ${storeIcon}
      <i class="fas fa-trash" data-action="itemDelete" data-item-id="${itemId}" title="Delete"></i>
    </div>`;
  }

  /**
   * ✋ In hand or put away (SR3 p.107, TODO 47) — only for weapons that can be holstered; the body's
   * own weapons (unarmed, cyber-melee) and non-weapons get nothing. Readying costs a Simple Action.
   */
  _readyIcon(itemId) {
    const item = this.actor?.items?.get(itemId);
    const RW = game.sr3e.ReadyWeapon;
    if (!item || !RW || !RW.READY_TYPES.includes(item.type)
      || ['UNA', 'CYB'].includes(String(item.system?.category ?? '').toUpperCase())) return '';
    const ready = RW.isReady(item);
    const batch = RW.readiesInBatches(item);
    const held  = RW.inHandCount(item);
    const per   = RW.thrownPerReady(this.actor.system.attributes?.quickness?.value);
    return `${this._aimIcon(item)}<i class="fas fa-hand sr-ready-toggle${ready ? ' is-ready' : ''}" data-action="toggleReady" data-item-id="${itemId}"
      title="${ready ? 'Ready — in hand. Click to put it away (holster, sheathe, sling).'
                     : 'Put away. Click to ready it — a Simple Action (SR3 p.107).'}${batch
        ? ` One Ready Weapon readies ${per} (½ Quickness).${ready ? ' Shift-click to ready more.' : ''}` : ''}"></i>${held === null ? ''
        : `<span class="sr-ready-count" title="${held} in hand">${held}</span>`}`;
  }

  /** 🎯 Take Aim on a ranged weapon's row, with what is held on it (TODO 341, SR3 p.107). */
  _aimIcon(item) {
    if (!TakeAim.canAim(item)) return '';
    const n = TakeAim.points(this.actor.system.aim, item.id);
    return `<i class="fas fa-crosshairs sr-aim-take${n ? ' is-aiming' : ''}" data-action="takeAim" data-item-id="${item.id}"
      title="Take Aim — a Simple Action, −1 TN each, held until you do anything else (SR3 p.107).${n ? ` ${n} held. Shift-click to drop it.` : ''}"></i>${n
        ? `<span class="sr-ready-count" title="${n} aim held">−${n}</span>` : ''}`;
  }

  static async _onTakeAim(event, target) {
    event.preventDefault();
    const item = this.actor.items.get(target.dataset.itemId);
    if (!item) return;
    if (event.shiftKey) return game.sr3e.SR3EActionLedger?.dropAim(this.actor, 'dropped');
    return game.sr3e.SR3EItem.takeAim(this.actor, item);
  }

  /** ✋ Toggle ready. Readying is a Simple Action (charged if it is this character's phase); putting away is free. */
  static async _onToggleReady(event, target) {
    event.preventDefault();
    const item = this.actor.items.get(target.dataset.itemId);
    if (!item) return;
    const RW = game.sr3e.ReadyWeapon;
    // Shift-click on a readied batch takes another Ready Weapon for more of them (TODO 342).
    const now = !RW.isReady(item) || (event.shiftKey && RW.inHandCount(item) !== null);
    if (now) game.sr3e.SR3EActionLedger?.begin(this.actor);   // its own snapshot, not the last flow's (TODO 152)
    await item.update(now ? RW.readyUpdate(item, this.actor.system.attributes?.quickness?.value) : { 'system.ready': false });
    if (now) game.sr3e.SR3EActionLedger?.charge(this.actor, 'readyWeapon', item.name);
    else await game.sr3e.SR3EActionLedger?.dropAim(this.actor, 'putting a weapon away');
    // Putting the equipped melee weapon away unequips it (TODO 49): it is no longer in hand to defend with.
    if (!now && RW.unequipsOnPutAway(item, this.actor.system.equippedMelee)) await this.actor.update({ 'system.equippedMelee': '' });
    // More in hand than there are hands (TODO 49) — said, never refused.
    const u = game.sr3e.Hands?.usage(this.actor.items, this.actor.system, i => game.sr3e.ReadyWeapon.isReady(i));
    if (now && u?.over) ui.notifications.warn(`${this.actor.name} is holding ${u.used} hands' worth with ${u.have} hands — put something away.`);
  }

  /**
   * What is in hand (TODO 49): the readied weapons, the hands they take, and the hands the character
   * has — 2 + `extraHands` (the GM's box, for extra cyber-limbs). Over-full is REPORTED, never refused.
   */
  _handsLine(actor) {
    const H = game.sr3e.Hands, RW = game.sr3e.ReadyWeapon;
    if (!H || !RW) return '';
    const u = H.usage(actor.items, actor.system, i => RW.isReady(i));
    const held = u.held.map(h => `${h.name}${h.hands === 2 ? ' (2)' : ''}`).join(', ') || 'nothing';
    const gm = game.user.isGM;
    return `<div class="sr-hands-line${u.over ? ' is-over' : ''}" title="In hand = readied (✋). SR3 p.112: only pistol- or SMG-class guns one in each hand.">
      ✋ In hand: <strong>${u.used}</strong> of ${u.have} hands — ${held}${u.over ? ' — more than the character has; put something away' : ''}
      <span class="sr-hands-extra">extra hands <input type="number" ${gm ? 'name="system.extraHands"' : 'disabled'} value="${actor.system.extraHands ?? 0}" min="0" max="4" style="width:36px" title="Extra cyber-limbs — the GM's call"/>
      ${game.sr3e.SR3ESourceBooks?.optionalRuleAllowed('cc') ? `Ambidexterity <strong title="The Ambidexterity Edge: 0, 2, 4, 6 or 8 points (CC p.96). Add or change it on the ⚖ Edges/Flaws tab.">${TwoWeapon.ambidexterity(actor.system)}</strong>` : ''}</span>
    </div>`;
  }

  /** True when a weapon is empty and ammo tracking is on (so its roll icon is disabled). */
  _weaponOutOfAmmo(w) {
    if (!game.settings.get('The2ndChumming3e', 'trackAmmo')) return false;
    if (w.type === 'firearm') return (w.system.loadedRounds ?? 0) <= 0;
    if (w._usesNockedAmmo?.()) return (w.system.loadedRounds ?? 0) <= 0;  // bows/crossbows
    return false; // thrown handled in its own row renderer
  }

  /** "Nocked" cell for a depleting bow/crossbow — shows the loaded arrow/bolt (capacity 1). */
  _bowNockedCell(w) {
    if (!(w._usesNockedAmmo?.())) return '—';
    const noun   = w._weaponLoadMechanism() === 'bolt' ? 'Bolt' : 'Arrow';
    const loaded = w.system.loadedRounds ?? 0;
    const color  = loaded <= 0 ? 'var(--sr-red)' : 'var(--sr-text)';
    return `<span style="color:${color}">${loaded > 0 ? noun : 'empty'}</span>`;
  }

  _meleeControls(itemId, isEquipped, isAwakened = false, isFocus = false, focusActive = false, stored = null) {
    const storeIcon = stored !== null ? `<i class="fas fa-home" data-action="toggleStored" data-item-id="${itemId}"
      style="color:${stored ? 'var(--sr-gold)' : 'var(--sr-dim)'}"
      title="${stored ? 'Remove from storage' : 'Put in storage'}"></i>` : '';
    // A LABELLED BUTTON, not a bare icon (TODO 46). Reported from the table as "not
    // showing" — and it always was, but unequipped it rendered as one more grey glyph in a
    // row of four to six (home, dice, fist, edit, trash, plus Focus?/Active?), with nothing
    // marking the single control that decides how the character fights. Matching the
    // btn-xs style already used by Focus?/Active? in this same row makes it read as
    // something you press, and the equipped state is stated in words rather than in a
    // colour shift that means nothing until you have seen both states side by side.
    // Back to the fist ICON, not a text button (TODO 46, revised after play).
    //
    // `.item-controls` is a 108px flex strip styled for icons — dropping a padded,
    // bordered btn-xs into it crowds the row and breaks the alignment. (Focus?/Active?
    // are btn-xs and predate this; matching them was the wrong model to copy.)
    //
    // The original problem still has to be solved though: unequipped, the fist was one
    // more grey glyph among five and nothing marked the control that decides how the
    // character fights. So the icon now carries its own affordance — a bordered pill,
    // accent-filled when equipped — which reads as a control at icon size instead of
    // relying on a colour shift you can only interpret having seen both states.
    const equipIcon = `<i class="fas fa-hand-rock sr-equip-melee${isEquipped ? ' is-equipped' : ''}"
         data-action="equipMelee" data-item-id="${itemId}"
         title="${isEquipped
           ? 'Equipped — this weapon defends you. Click to unequip.'
           : 'Equip as active melee weapon — this is the weapon that defends you.'}"></i>`;
    const focusBtns = isAwakened ? `
      <button type="button" class="btn-xs" data-action="toggleFocus" data-item-id="${itemId}"
              title="Is this a Weapon Focus?"
              style="${isFocus ? 'background:var(--sr-accent);color:#fff' : ''}">Focus?</button>
      ${isFocus ? `<button type="button" class="btn-xs" data-action="toggleFocusActive" data-item-id="${itemId}"
              title="Is this Focus currently active/bonded?"
              style="${focusActive ? 'background:var(--sr-green);color:#fff' : ''}">Active?</button>` : ''}
    ` : '';
    return `<div class="item-controls">
      ${this._readyIcon(itemId)}
      ${storeIcon}
      ${focusBtns}
      <i class="fas fa-dice-d6 rollable" data-action="rollMelee" data-item-id="${itemId}" title="Melee attack"></i>
      ${equipIcon}
      <i class="fas fa-edit" data-action="itemEdit" data-item-id="${itemId}" title="Edit"></i>
      <i class="fas fa-trash" data-action="itemDelete" data-item-id="${itemId}" title="Delete"></i>
    </div>`;
  }

  /* ------------------------------------------------------------------ */
  /*  Instance event handlers                                             */
  /* ------------------------------------------------------------------ */

  async _onFieldChange(ev) {
    const el = ev.currentTarget;

    // Pool current input: value = available, writes spent = total - available
    if (el.classList.contains('pool-current-input')) {
      const spentField = el.dataset.spentField;
      const total      = parseInt(el.dataset.poolTotal) || 0;
      if (spentField && !GmOnlyFields.canEdit(spentField, game.user.isGM)) return this.render();   // TODO 218
      const newAvail   = Math.max(0, parseInt(el.value) || 0);
      const spent      = Math.max(0, total - newAvail);
      if (spentField) await this.actor.update({ [spentField]: spent });
      return;
    }

    // Pool total input: value = desired total, writes mod = total - base
    if (el.classList.contains('pool-total-input')) {
      const modField  = el.dataset.modField;
      if (modField && !GmOnlyFields.canEdit(modField, game.user.isGM)) return this.render();   // TODO 218
      const base      = parseInt(el.dataset.poolBase) || 0;
      // TODO 225: under a gyro the displayed total is half the pool — invert that exactly.
      const inv       = CombatPool.modForTotal({ rest: base, total: parseFloat(el.value), gyro: el.dataset.poolGyro === '1' });
      const mod       = inv.mod;
      if (!inv.exact) ui.notifications.warn(`Combat Pool ${el.value} cannot be set exactly — it will read ${inv.total}.`);
      if (modField) await this.actor.update({ [modField]: mod });
      return;
    }

    const name  = el.name;
    const value = el.type === 'checkbox' ? el.checked
                : el.type === 'number'   ? (parseFloat(el.value) || 0)
                : el.value;
    if (!name) return;
    if (!GmOnlyFields.canEdit(name, game.user.isGM)) return this.render();   // TODO 218
    await this.actor.update({ [name]: value });
  }

  /* ------------------------------------------------------------------ */
  /*  Static action handlers                                              */
  /* ------------------------------------------------------------------ */

  static async _onSwitchTab(ev, target) {
    this._activeTab = target.dataset.tab;
    this.render();
  }

  static async _onRollAttr(ev, target) {
    const physicalDice = ev.shiftKey ?? false;
    const attr  = (target ?? ev.currentTarget).dataset.attr;
    const actor = this.actor;

    if (!actor.system)            actor.system = {};
    if (!actor.system.attributes) actor.system.attributes = {};

    actor.prepareDerivedData();

    let val = 0;
    try {
      if (attr === 'reaction') {
        const reaction = actor.system.attributes?.reaction ?? {};
        val = reaction.value;
        if (!val) {
          const quick = actor.system.attributes?.quickness?.base ?? 3;
          const intel = actor.system.attributes?.intelligence?.base ?? 3;
          val = Math.floor((quick + intel) / 2) + (reaction.bonus ?? 0);
        }
      } else {
        const attrData = actor.system.attributes?.[attr];
        if (attrData) {
          val = attrData.value ?? attrData.base ?? 3;
        } else {
          const defaults = {
            body: 3, quickness: 3, strength: 3, charisma: 3,
            intelligence: 3, willpower: 3, essence: 6, magic: 0
          };
          val = defaults[attr] || 3;
          actor.system.attributes[attr] = { base: val, value: val };
        }
      }
    } catch (e) {
      console.error(`SR3E | Error getting attribute ${attr}:`, e);
      val = 3;
    }

    /* ⚠ 0 is a REAL rating, not a missing one (TODO 102). This used to test `!val || val < 1`,
     * so a Charisma or Magic of 0 opened the dialog with 3 invented dice. The default stays for
     * a value that is genuinely not a number; a 0 goes through and `rollPool` refuses a 0 pool
     * itself ("dice pool is 0"). */
    if (!Number.isFinite(Number(val))) {
      console.warn(`SR3E | Attribute ${attr} has no usable value, using default`);
      val = 3;
    }
    val = Math.max(0, Number(val));

    const rollOptions = await SR3EActorSheet._promptRollOptions(actor, { defaultPool: val, rollAttr: attr, physicalDice });
    if (rollOptions) {
      const selectedAttr = rollOptions.selectedAttr ?? attr;
      const label = selectedAttr.charAt(0).toUpperCase() + selectedAttr.slice(1)
        + game.sr3e.SR3EActor.toxinRollNote(rollOptions.toxinDice)
        + (rollOptions.painResistanceTN ? ` — resisting pain (Pain Resistance −${rollOptions.painResistanceTN} TN)` : '');
      await actor.rollPool(rollOptions.pool ?? val, rollOptions.tn, label, rollOptions);
    }
  }

  static async _onRollSkill(ev, target) {
    const itemId = (target ?? ev.currentTarget).dataset.itemId;
    const item   = this.actor.items.get(itemId);
    if (!item) return;
    const physicalDice = ev.shiftKey ?? false;
    const rollOptions  = await SR3EActorSheet._promptSkillRollOptions(this.actor, item, { physicalDice });
    if (!rollOptions) return;
    const selectedItem = this.actor.items.get(rollOptions.selectedSkillId) ?? item;
    await selectedItem.rollSkill(rollOptions.tn, { ...rollOptions, pool: rollOptions.pool });
  }

  static async _onRollWeapon(ev, target) {
    const itemId = (target ?? ev.currentTarget).dataset.itemId;
    const item   = this.actor.items.get(itemId);
    if (!item) return;
    await item.rollWeapon({ physicalDice: ev.shiftKey ?? false });
  }

  static async _onRollInitiative(ev) {
    await this.actor.rollInitiative({ physicalDice: ev.shiftKey ?? false });
  }

  static async _onItemCreate(ev, target) {
    const type = (target ?? ev.currentTarget).dataset.type;
    const item = await Item.create({ name: `New ${type}`, type }, { parent: this.actor });
    item?.sheet?.render(true);
  }

  static async _onBrowseSkills(_ev, _target) {
    const actor = this.actor;
    const def   = await SR3EActorSheet._pickSkillDefinition();
    if (!def) return;

    const existing = actor.items.find(i => i.type === 'skill' && i.name === def.name);
    if (existing) {
      ui.notifications.warn(`${def.name} is already on this character.`);
      return;
    }
    const created = await SR3EActorSheet._createSkillItem(actor, def, 1);
    created?.sheet?.render(true);
  }

  /**
   * The skill browser, as a picker. Returns `{ name, category, attribute }` or `null`.
   *
   * ⚠ Extracted from `_onBrowseSkills` so the Spend Karma calculator can learn a skill the
   * character does not own yet (SR3 p.245, TODO 80). Two copies of a 60-line dialog would
   * drift, and the source-book filtering below is exactly the kind of thing that would drift
   * out of one of them.
   */
  static async _pickSkillDefinition() {
    const allSkills = SR3E.skills;

    // Build flat indexed list: { name, category, attribute }
    // Source-book filtering reaches SKILLS, not just packs (see SR3ESourceBooks.skillOffered).
    // Martial Arts is Cannon Companion content, and CC in turn REPLACES Unarmed Combat — so
    // the two move together and a table that has not enabled `cc` sees neither change.
    //
    // ⚠ Presentation only. A character who already has one of these keeps it and keeps rolling
    // it, exactly as with gear from a book switched off later.
    const entries = [];
    for (const [cat, skills] of Object.entries(allSkills)) {
      for (const s of skills) {
        if (!game.sr3e.SR3ESourceBooks.skillOffered(s.name, cat)) continue;
        entries.push({ name: s.name, category: cat, attribute: s.linkedAttribute });
      }
    }
    entries.sort((a, b) => a.name.localeCompare(b.name));

    const rowsHtml = entries.map((e, i) => {
      const attrLabel = e.attribute === 'lan' ? 'LAN'
        : e.attribute ? e.attribute.charAt(0).toUpperCase() + e.attribute.slice(1, 3)
        : '—';
      return `<div class="sk-row" data-idx="${i}"
          data-search="${e.name.toLowerCase()} ${e.category.toLowerCase()}"
          style="padding:4px 8px;cursor:pointer;border-bottom:1px solid var(--sr-border);display:flex;gap:6px;align-items:center">
          <span style="font-size:10px;color:var(--sr-muted);min-width:120px">[${e.category}]</span>
          <span style="flex:1">${e.name}</span>
          <span style="font-size:10px;color:var(--sr-accent)">${attrLabel}</span>
        </div>`;
    }).join('');

    let selectedIdx = null;

    // Wired per dialog through DialogV2.wait's `render` option (TODO 20) — never the global hook.
    const wireDialog = (app, html) => {

      const filterInput = html.querySelector('#sk-filter');
      const idxInput    = html.querySelector('#sk-idx');
      const rows        = html.querySelectorAll('.sk-row');

      filterInput.addEventListener('input', () => {
        const v = filterInput.value.toLowerCase();
        rows.forEach(r => {
          r.style.display = (!v || r.dataset.search.includes(v)) ? '' : 'none';
        });
      });

      filterInput.addEventListener('keydown', e => {
        if (e.key === 'Enter') e.preventDefault();
      });

      rows.forEach(r => {
        r.addEventListener('click', () => {
          rows.forEach(rr => rr.style.background = '');
          r.style.background = 'color-mix(in srgb,var(--sr-accent) 20%,transparent)';
          idxInput.value = r.dataset.idx;
        });
      });

      // Foundry's own ApplicationV2 focus-management runs after this hook fires and
      // steals focus back to the default button — defer ours to win that race.
      requestAnimationFrame(() => filterInput.focus());
    };

    await foundry.applications.api.DialogV2.wait({
      render: (_event, dialog) => wireDialog(dialog, dialog.element),
      window: { title: 'Browse Skills' },
      content: `
        <div style="padding:4px 0">
          <input id="sk-filter" type="text" placeholder="Type to filter…"
                 style="width:100%;margin-bottom:6px"/>
          <div style="max-height:360px;overflow-y:auto;border:1px solid var(--sr-border);border-radius:var(--r)">
            ${rowsHtml}
          </div>
          <input type="hidden" id="sk-idx" value=""/>
        </div>`,
      buttons: [
        { label: 'Add to Character', action: 'add', default: true,
          callback: (_e, _b, d) => {
            const v = d.element.querySelector('#sk-idx')?.value;
            selectedIdx = v !== '' && v != null ? parseInt(v) : null;
          } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });

    if (selectedIdx == null || isNaN(selectedIdx)) return null;
    return entries[selectedIdx] ?? null;
  }

  /** Create a skill item from a `_pickSkillDefinition` result. */
  static async _createSkillItem(actor, def, rating) {
    const [created] = await actor.createEmbeddedDocuments('Item', [{
      name:   def.name,
      type:   'skill',
      system: {
        category:        def.category,
        skillType:       skillTypeForCategory(def.category),
        skillName:       def.name,
        linkedAttribute: def.attribute,
        rating,
        description:     SkillDescriptions.for({ name: def.name, category: def.category, skillType: skillTypeForCategory(def.category) }),
      },
    }]);
    return created;
  }

  static _onItemEdit(ev, target) {
    const itemId = (target ?? ev.currentTarget).dataset.itemId;
    const item   = this.actor.items.get(itemId);
    item?.sheet?.render(true);
  }

  static async _onItemDelete(ev, target) {
    const itemId = (target ?? ev.currentTarget).dataset.itemId;
    const item   = this.actor.items.get(itemId);
    if (!item) return;
    
    const confirmed = await foundry.applications.api.DialogV2.confirm({
      window: { title: `Delete ${item.name}?` },
      content: `<p>Delete <strong>${item.name}</strong>? This cannot be undone.</p>`
    });
    
    if (confirmed) {
      if (this.actor.system.equippedArmor === itemId) {
        await this.actor.update({ "system.equippedArmor": "" });
      }
      if (this.actor.system.equippedMelee === itemId) {
        await this.actor.update({ "system.equippedMelee": "" });
      }
      await item.delete();
    }
  }

  /**
   * Clear the Essence override so the value follows installed cyberware again.
   *
   * Writes `null`, not 0 — 0 is a legitimate override meaning “this character has lost no
   * Essence at all”, which is a different statement from “nobody has said”. Conflating them
   * would make the reset button read as “your chrome is free”.
   */
  /** 👁 Perception Test (TODO 304) — SR3 p.231-232; the dice, never the verdict. */
  static async _onOpenPerception(_event, _target) {
    await game.sr3e.SR3EPerception.open(this.actor);
  }

  /** ⚡ Surprise Test (SR3 p.109, TODO 434) — Reaction dice; the Edges and Flaws that touch it are in the numbers. */
  static async _onOpenSurprise(_event, _target) {
    await game.sr3e.SR3EEdgesFlaws.surpriseTest(this.actor);
  }

  /** 🩹 Healing (TODO 115) — the guided flow, one card per roll. */
  static async _onOpenHealing(_event, _target) {
    await game.sr3e.SR3EHealing.open(this.actor);
  }

  /** ⚰ Cyberzombie on or off · M&M pp.50-54 (TODO 111) — GM only. It is what lets Essence go below 0. */
  static async _onToggleCybermancy(_event, _target) {
    if (!game.user.isGM) { ui.notifications.warn('Only the GM marks a cyberzombie.'); return; }
    const cy = this.actor.system?.cybermancy ?? {};
    await this.actor.update({ 'system.cybermancy': { ...cy, is: !cy.is } });
  }

  /** ＋/✕ CDS · M&M p.59 (TODO 111) — GM only; the effects are stated, never applied to a roll. */
  static async _onToggleCds(_event, _target) {
    if (!game.user.isGM) { ui.notifications.warn('Only the GM sets CDS.'); return; }
    const cy = this.actor.system?.cybermancy ?? {};
    await this.actor.update({ 'system.cybermancy': { ...cy, cds: !cy.cds } });
  }

  /** 🎲 The periodic CDS Willpower Test · M&M p.59 (TODO 111) — the GM rolls it when it is due. */
  static async _onCdsCheck(_event, _target) {
    if (!game.user.isGM) { ui.notifications.warn('The GM makes the CDS test.'); return; }
    const CZ   = game.sr3e.Cyberzombie;
    const ess  = this.actor.system?.attributes?.essence?.value ?? 6;
    const test = CZ.cdsTest(ess);
    if (!test) { ui.notifications.warn(`${this.actor.name}: Essence is above 0 — no CDS test (${CZ.PAGE}).`); return; }
    const wil = this.actor.system?.attributes?.willpower?.value ?? 0;
    await this.actor.rollPool(wil, test.tn, `⚰ Chronic Dissociation Syndrome — ${this.actor.name}`, {
      footerNote: `No successes and the character develops CDS (${CZ.PAGE}): ${CZ.CDS_EFFECTS.note}, dying in `
        + `${CZ.weeksToLive(wil)} weeks. One test every ${test.months} months at this Essence. Mark it on the Cyber tab.`,
    });
  }

  /**
   * 🧠 TLE-x on or off · M&M p.60 (TODO 110) — GM only. Clearing it counts a brain surgery, because the
   * book allows only two: "it can only be done twice".
   */
  static async _onToggleTlex(_event, _target) {
    if (!game.user.isGM) { ui.notifications.warn('Only the GM sets TLE-x.'); return; }
    const MBW  = game.sr3e.MoveByWire;
    const tlex = this.actor.system?.tlex ?? {};
    const has  = !!tlex.has;
    const surg = Math.max(0, Number(tlex.surgeries) || 0);
    if (has && MBW.surgeryExhausted(surg)) {
      ui.notifications.warn(`${this.actor.name}: brain surgery has already been done ${surg} times — `
        + `"it can only be done twice" (${MBW.PAGE}). Edit the record by hand if the GM is overruling that.`);
    }
    await this.actor.update({ 'system.tlex': { has: !has, surgeries: has ? surg + 1 : surg } });
  }

  /** ⚙ Apply Stress — GM only, because Stress is the GM saying what a wound did (TODO 109). */
  static async _onApplyStress(_event, _target) {
    await game.sr3e.SR3EStress.open(this.actor);
  }

  /** 🔧 Buy or build a modded item (TODO 283). */
  static async _onBuildModded(_event, _target) {
    await game.sr3e.SR3EModdedBuy.open(this.actor);
  }

  /** 🛒 Buy gear — anyone who owns the sheet; the rules are SR3 pp.272-273 (TODO 82). */
  /** The permits held · SR3 pp.273-274 (TODO 374). '' when none. */
  static permitsHtml(actor) {
    const permits = actor.system?.permits ?? [];
    if (!permits.length) return '';
    const esc = s => foundry.utils.escapeHTML(String(s ?? ''));
    return `<div class="sr-permits" style="margin:6px 0;padding:4px 6px;border:1px dashed var(--sr-border)">
      <div style="font-weight:bold">📄 Permits</div>
      ${permits.map(p => `<div style="font-size:12px">${esc(p.name)} — to ${p.type === 'transport' ? 'possess and transport' : 'possess'}
        <a data-action="permitRemove" data-name="${esc(p.name)}" style="cursor:pointer" title="Remove this permit">✕</a></div>`).join('')}
    </div>`;
  }

  static async _onPermitRemove(_event, target) {
    const permits = (this.actor.system.permits ?? []).filter(p => p.name !== target.dataset.name);
    await this.actor.update({ 'system.permits': permits });
  }

  static async _onCyberRemove(_event, target) {
    await game.sr3e.SR3EStreet.remove(this.actor, target.dataset.itemId);
  }

  static async _onStreet(_event, _target) {
    await game.sr3e.SR3EStreet.menu(this.actor);
  }

  static async _onBuyGear(_event, _target) {
    await game.sr3e.SR3EPurchase.open(this.actor);
  }

  /**
   * 🎲 Wound effects — GM only (TODO 129, M&M pp.126-129). Rolls the Wound Effect Table and the
   * Essence slot, then offers ⚙ Apply Stress for whatever it named. Nothing is applied by it.
   */
  static async _onWoundEffects(_event, _target) {
    await game.sr3e.SR3EStress.openWoundEffects(this.actor);
  }

  static async _onEssenceRecalc(_event, _target) {
    // GM only — clearing the mark refunds Essence lost to removed cyberware (M&M p.147).
    if (!game.user.isGM) { ui.notifications.warn('Only the GM can reset Essence loss.'); return; }
    await this.actor.update({ 'system.attributes.essence.lost': null });
    ui.notifications.info(`${this.actor.name}: Essence now follows installed cyberware.`);
  }

  static async _onWoundBox(ev, target) {
    const el    = target ?? ev.currentTarget;
    const { track, box } = el.dataset;
    const cur    = this.actor.system.wounds?.[track]?.value ?? 0;
    const newVal = cur === parseInt(box) ? parseInt(box) - 1 : parseInt(box);
    await this.actor.update({ [`system.wounds.${track}.value`]: newVal });
  }

  static async _onRollMelee(ev, target) {
    const itemId = (target ?? ev.currentTarget).dataset.itemId;
    const item   = this.actor.items.get(itemId);
    if (!item) return;
    await item.rollMelee({ physicalDice: ev.shiftKey ?? false });
  }

  /**
   * Activate an Attribute Boost (SR3 p.168-169) — a Magic Test, a duration, and a Drain
   * bill when it lapses. The whole flow lives on the document; the sheet only triggers it.
   */
  /** 💊 Take a dose (M&M pp.105-109) — TODO 124. */
  static async _onTakeDrug(event, target) {
    event.preventDefault();
    const item = this.actor.items.get(target.closest('[data-item-id]')?.dataset.itemId);
    if (item) await game.sr3e.SR3EDrugs.take(this.actor, item);
  }

  /**
   * A button on the Substances block (TODO 124): `data-op` wearOff | crashOver | day | fix | monthly
   * | kick | tolerance | forced | clear, on the record `data-key`.
   */
  static async _onDrugRecord(event, target) {
    event.preventDefault();
    const D = game.sr3e.SR3EDrugs, R = D.rules, actor = this.actor;
    const key = target.dataset.key, op = target.dataset.op;
    const s = D.record(actor, key);
    if (!s) return;
    switch (op) {
      case 'wearOff':   return D.wearOff(actor, key);
      case 'crashOver': return D.crashOver(actor, key);
      case 'day':       return D.passDay(actor, key);
      case 'fix':
      case 'monthly':   for (const t of R.addictTests(s)) await D.postTest(actor, key, { ...t, kind: op }); return;
      case 'kick':      return D.postTest(actor, key, { kind: 'kick', attr: 'willpower', tn: R.kickTN(s) });
      case 'tolerance': return D.postTest(actor, key, { kind: 'tolerance', tn: s.toleranceDue ?? s.tolerance });
      case 'forced':    return D.act(null, { act: 'withdrawal', ownerId: actor.id, key, forced: true });
      case 'clear': {
        const ok = await foundry.applications.api.DialogV2.confirm({ window: { title: 'Clear the record' },
          content: `<p>Forget ${actor.name}'s whole history with <strong>${s.name}</strong> — doses, Addiction, Tolerance and withdrawal?</p>` });
        if (ok) await D.write(actor, key, null);
        return;
      }
      default: return;
    }
  }

  /** Switch a triggered augmentation on or off (M&M p.63, p.71) — TODO 30. */
  static async _onToggleAugmentation(event, target) {
    event.preventDefault();
    await game.sr3e.SR3EActor.toggleAugmentation(this.actor, target.dataset.itemId);
  }

  static async _onAttributeBoost(event, target) {
    event.preventDefault();
    const itemId = target.dataset.itemId;
    await game.sr3e.SR3EActor.openAttributeBoost(this.actor, itemId);
  }

  static async _onRollUnarmed(_ev, _target) {
    const SR3EItem = game.sr3e.SR3EItem;
    await SR3EItem.rollMeleeAttack(this.actor, SR3EItem._unarmedWeapon(this.actor));
  }

  /** Add an implant's weapon entry (TODO 151) — the same item the install hook makes. */
  static async _onArmImplant(_ev, target) {
    // A built-in's id is "<limb id>.<mod id>" (TODO 276) — found among the actor's implants, not its items.
    const implant = CyberWeapons.implants([...this.actor.items]).find(i => i.id === target.dataset.itemId);
    const data    = implant ? CyberWeapons.weaponData(implant) : null;
    if (!data) return;
    await this.actor.createEmbeddedDocuments('Item', [data]);
  }

  static async _onRollSpell(ev, target) {
    const itemId = (target ?? ev.currentTarget).closest('[data-item-id]')?.dataset.itemId
                ?? (target ?? ev.currentTarget).dataset.itemId;
    const item   = this.actor.items.get(itemId);
    if (!item) return;
    await item.rollSpell({ physicalDice: ev.shiftKey ?? false });
  }

  /** Several spells with one action — SR3 p.181 (TODO 370). */
  static async _onCastSeveral(ev) {
    await game.sr3e.SR3EItem.castSeveral(this.actor, { physicalDice: ev.shiftKey ?? false });
  }

  /** 🕯 Ritual sorcery — MitS pp.34-38 (TODO 369). */
  static async _onRitualSorcery() { await game.sr3e.SR3ERitual.open(this.actor); }

  /** Declare Spell Defense, or change who it protects — SR3 p.183 (TODO 370). */
  static async _onSpellDefense() {
    await game.sr3e.SR3EActor.promptSpellDefenseFor(this.actor);
  }

  static async _onDispelSpell(_ev, _target) {
    await this.actor.rollDispel();
  }

  /* ── Sustained spells · SR3 p.178 ─────────────────────────────────────────── */

  /** Hold a spell by hand — for one cast before this existed, or a GM's edge case. */
  static async _onSustainAdd(_ev, _target) {
    // Sustained and Permanent spells, plus any with no duration set — never an Instant one.
    const spells = this.actor.items.filter(i => i.type === 'spell'
        && (!String(i.system.duration ?? '').trim() || game.sr3e.SR3EActor.isSustainable(i.system.duration)))
      .sort((a, b) => a.name.localeCompare(b.name));
    const opts = spells.map(s => `<option value="${s.id}">${s.name} (${s.system.duration || '—'})</option>`).join('');
    let entry = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `Sustain a spell — ${this.actor.name}` },
      content: `<div style="display:flex;flex-direction:column;gap:6px;padding:4px 0;font-size:12px">
        <label>Spell <select id="sus-spell" style="width:100%"><option value="">— other (type a name) —</option>${opts}</select></label>
        <label>Name <input type="text" id="sus-name" placeholder="for a spell not on the sheet"/></label>
        <label>Force <input type="number" id="sus-force" value="1" min="1" max="30" style="width:60px"/></label>
        <label>Target <input type="text" id="sus-target" placeholder="optional"/></label>
        <label><input type="checkbox" id="sus-focus"/> Held by a sustaining focus (no TN cost)</label>
      </div>`,
      buttons: [
        { label: 'Sustain', action: 'go', default: true, callback: (_e, _b, d) => {
            const el = d.element;
            const item = this.actor.items.get(el.querySelector('#sus-spell')?.value);
            const name = item?.name ?? el.querySelector('#sus-name')?.value?.trim();
            if (!name) return;
            entry = {
              name, spellItemId: item?.id ?? '',
              force:  Math.max(1, parseInt(el.querySelector('#sus-force')?.value) || 1),
              target: el.querySelector('#sus-target')?.value?.trim() ?? '',
              focus:  !!el.querySelector('#sus-focus')?.checked,
            };
            if (entry.focus) SR3EFoci.warnSustain(this.actor, entry);
          } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (entry) await this.actor.sustainSpell(entry);
  }

  /** ✕ — stop sustaining (a Free Action, p.178). */
  static async _onSustainDrop(_ev, target) {
    await this.actor.dropSustained(target.dataset.sustainId);
  }

  /** Focus tick — a focus-held spell costs no TN. */
  static async _onSustainFocus(_ev, target) {
    if (target.checked) {
      const e = (this.actor.system.sustainedSpells ?? []).find(x => x.id === target.dataset.sustainId);
      if (e) SR3EFoci.warnSustain(this.actor, e);
    }
    await this.actor.setSustainedFocus(target.dataset.sustainId, !!target.checked);
  }

  /** 🎲 — the Sorcery Test to keep a spell after taking damage (p.178). */
  static async _onSustainCheck(_ev, target) {
    const e = (this.actor.system.sustainedSpells ?? []).find(x => x.id === target.dataset.sustainId);
    if (e) await game.sr3e.SR3EActor.rollSustainCheck({ actorId: actorRef(this.actor), name: e.name, force: e.force });
  }

  static async _onQuickenBarrier(_ev, target) { await game.sr3e.SR3EMetamagic.openQuickBarrier(this.actor, target.dataset.sustainId); }

  /** ✦ — quicken a sustained spell (MitS p.77, TODO 379). */
  static async _onSustainQuicken(_ev, target) {
    await game.sr3e.SR3EMetamagic.openQuicken(this.actor, target.dataset.sustainId);
  }

  static async _onBanishSpirit(_ev, _target) {
    await this.actor.rollBanish();
  }

  static async _onControlSpirit(_ev, _target) {
    await game.sr3e.SR3EControl.open(this.actor);   // SR3 p.189, TODO 425
  }

  static async _onSummonSpirit(ev, target) {
    const itemId = (target ?? ev.currentTarget).closest('[data-item-id]')?.dataset.itemId
                ?? (target ?? ev.currentTarget).dataset.itemId;
    const item = this.actor.items.get(itemId);
    const defaultType = item?.system?.spiritType ?? 'earth_elemental';
    const { SR3ESpiritSummoning } = await import('../documents/SR3ESpiritSummoning.js');
    await SR3ESpiritSummoning.openSummonDialog(this.actor, defaultType);
  }

  static async _onResetAllPools(_ev, _target) {
    await this.actor.update({
      'system.combatPoolSpent': 0,
      'system.controlPoolSpent': 0,
      'system.spellPoolSpent':  0,
      'system.astralPoolSpent': 0,
      'system.initiatePoolSpent': 0,
    });
  }

  /**
   * GM: undo a Good Karma purchase from its 📒 Ledger line (TODO 212). Reported in play, 2026-10-11:
   * there was no way to take a spend back. Lists the refund and everything the purchase changed,
   * each row untickable (as the action tracker's ↺ does) — something may have moved on since, and
   * the GM decides. Then refunds as a NEW ledger line and marks the original undone.
   */
  static async _onUndoKarmaSpend(_ev, target) {
    if (!game.user.isGM) return;
    const actor = this.actor;
    const L     = game.sr3e.Ledger;
    const all   = L.of(actor.system);
    const kind  = target?.dataset?.kind || 'karma';
    const idx   = L.find(all, Number(target?.dataset?.when), null, kind);
    const entry = all[idx];
    if (kind === 'total') return SR3EActorSheet._undoKarmaAward(actor, entry);
    const plan  = L.revertPlan(entry);
    if (!plan) { ui.notifications.warn('That line cannot be undone — it was undone already, or it carries no record of what it bought.'); return; }
    const esc  = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const show = v => esc(Array.isArray(v) ? `${v.length} specialisation${v.length !== 1 ? 's' : ''}` : JSON.stringify(v));
    const rowsHtml = [
      `<label><input type="checkbox" class="undo-refund" checked/> Refund ${kind === 'nuyen' ? `${plan.refund.toLocaleString('en-US')}¥` : `${plan.refund} Good Karma`}</label>`,
      ...plan.actor.map((a, i) => `<label><input type="checkbox" class="undo-actor" data-i="${i}" checked/> ${a.add ? `Refund ${a.add.toLocaleString('en-US')}¥` : `${esc(a.path.replace(/^system\./, ''))} → ${show(a.value)}`}</label>`),
      ...plan.items.map((it, i) => {
        const gone = !actor.items.get(it.id);
        return gone
          ? `<div style="color:var(--sr-muted)"><em>${esc(it.name)} was deleted since — nothing to put back.</em></div>`
          : `<label><input type="checkbox" class="undo-item" data-i="${i}" checked/> ${esc(it.name)}: ${Object.entries(it.update).map(([k, v]) => `${esc(k.split('.').pop())} → ${show(v)}`).join(', ')}</label>`;
      }),
      ...plan.deleteItems.map((it, i) => `<label><input type="checkbox" class="undo-delete" data-i="${i}" checked/> Remove ${esc(it.name)}</label>`),
      // Another actor the purchase wrote (a bound guard elemental, TODO 219): set back by the GM-routed write.
      ...plan.others.map((o, i) => (fromUuidSync(o.uuid)
        ? `<label><input type="checkbox" class="undo-other" data-i="${i}" checked/> ${esc(o.name)}: ${Object.entries(o.update).map(([k, v]) => `${esc(k.split('.').pop())} → ${show(v)}`).join(', ')}</label>`
        : `<div style="color:var(--sr-muted)"><em>${esc(o.name)} is gone — nothing to put back.</em></div>`)),
    ].join('');
    let picked = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `Undo — ${entry.reason || 'karma spend'}` },
      content: `<div style="display:flex;flex-direction:column;gap:4px;padding:6px;font-size:12px">${rowsHtml}</div>`,
      buttons: [
        { label: '↺ Undo', action: 'undo', default: true, callback: (_e, _b, d) => {
          const el  = d.element;
          const idx = cls => [...el.querySelectorAll(`.${cls}:checked`)].map(x => Number(x.dataset.i));
          picked = { refund: !!el.querySelector('.undo-refund')?.checked,
                     actor: idx('undo-actor'), items: idx('undo-item'), deletes: idx('undo-delete'), others: idx('undo-other') };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!picked) return;

    for (const i of picked.items) {
      const it = plan.items[i];
      await actor.items.get(it.id)?.update(it.update);
    }
    for (const i of picked.others) {
      const o = plan.others[i];
      if (fromUuidSync(o.uuid)) await game.sr3e.SR3EQuery.asGM('sr3e.actor.set', { uuid: o.uuid, changes: o.update });
    }
    const toDelete = picked.deletes.map(i => plan.deleteItems[i].id).filter(id => actor.items.get(id));
    if (toDelete.length) await actor.deleteEmbeddedDocuments('Item', toDelete);
    const upd = {};
    for (const i of picked.actor) { const a = plan.actor[i]; upd[a.path] = a.add ? (Number(foundry.utils.getProperty(actor, a.path)) || 0) + a.add : a.value; }
    if (picked.refund) upd[`system.${kind}`] = (actor.system[kind] ?? 0) + plan.refund;
    if (Object.keys(upd).length) await actor.update(upd, { ledgerReason: `↺ Undid: ${entry.reason || 'karma spend'}` });
    // Mark the original line, found again by its time — the refund above appended a line.
    const now = L.of(actor.system);
    const at  = L.find(now, entry.when, entry.reason, kind);
    if (at >= 0) await actor.update({ 'system.ledger': L.markReverted(now, at) });
    ui.notifications.info(`${actor.name}: undid "${entry.reason || 'karma spend'}".`);
  }

  /** GM: accept the offer on Bio → Resources (TODO 217). Asked first; the 📒 records it. */
  static async _onCorrectKarmaPool() {
    if (!game.user.isGM) return;
    const actor = this.actor;
    const x = game.sr3e.SR3EActor.karmaPoolExcess(actor.system);
    if (!x) return;
    let ok = false;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `Correct Karma Pool — ${actor.name}` },
      content: `<p>Set the Karma Pool from <strong>${x.pool}</strong> to <strong>${x.expected}</strong>, what a Total Karma of
        ${x.total} gives? Good Karma and Total Karma are not changed.</p>`,
      buttons: [
        { label: 'Set it', action: 'set', callback: () => { ok = true; } },
        { label: 'Cancel', action: 'cancel', default: true },
      ],
    });
    if (!ok) return;
    await actor.update({ 'system.karmaPool': x.expected }, { ledgerReason: 'Karma Pool corrected to Total Karma' });
  }

  /**
   * GM: undo a karma AWARD from its 📒 Total Karma line (TODO 267, asked 2026-10-25). Award Karma and Session Rewards
   * record what they added; this takes those amounts back off the CURRENT values (so a purchase made since stays),
   * each an untickable row, as a NEW line, and marks the award undone. ⚠ Good Karma already spent may go below 0 —
   * said, never refused; the Pool and nuyen stop at 0.
   */
  static async _undoKarmaAward(actor, entry) {
    const L    = game.sr3e.Ledger;
    const plan = L.awardPlan(entry, actor.system,
      { divisor: game.sr3e.SR3EActor.karmaPoolDivisor(actor.system.metatype) });
    if (!plan?.length) { ui.notifications.warn('That award cannot be undone — it was undone already, or it carries no record of what it gave.'); return; }
    const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const rowsHtml = plan.map((r, i) => `<label><input type="checkbox" class="undo-award" data-i="${i}" checked/>
        ${esc(r.label)} ${r.delta} (${r.from} → ${r.to})${r.short
          ? ` <span style="color:var(--sr-amber)">— ${r.key === 'karma' ? 'some was spent since; it goes below 0' : 'stops at 0'}</span>` : ''}${r.moved
          ? ` <span style="color:var(--sr-muted)">(not this award's own split: counted from today's Total Karma)</span>` : ''}</label>`).join('');
    let picked = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `Undo award — ${entry.reason || 'karma award'}` },
      content: `<div style="display:flex;flex-direction:column;gap:4px;padding:6px;font-size:12px">${rowsHtml}</div>`,
      buttons: [
        { label: '↺ Undo', action: 'undo', default: true, callback: (_e, _b, d) => {
          picked = [...d.element.querySelectorAll('.undo-award:checked')].map(x => Number(x.dataset.i));
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!picked) return;
    const upd = {};
    for (const i of picked) upd[plan[i].path] = plan[i].to;
    if (Object.keys(upd).length) await actor.update(upd, { ledgerReason: `↺ Undid award: ${entry.reason || 'karma award'}` });
    const now = L.of(actor.system);
    const at  = L.find(now, entry.when, entry.reason, 'total');
    if (at >= 0) await actor.update({ 'system.ledger': L.markReverted(now, at) });
    ui.notifications.info(`${actor.name}: undid the award "${entry.reason || 'karma award'}".`);
  }

  /** ⏳ Allocate Karma Pool to an extended action — spell research, enchanting, a Matrix utility (SR3 p.248, TODO 232). */
  static async _onCommitKarmaPool() {
    const actor = this.actor;
    let out = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `⏳ Extended action — ${actor.name}` },
      content: `<div style="font-size:12px;display:flex;flex-direction:column;gap:6px;padding:6px">
        <p style="margin:0">The GM may let a character use Karma Pool on a time-consuming action. The points go to the Skill Test <em>when the task begins</em>, and the pool does not refresh until it is done (SR3 p.248). ${KarmaPool.available(actor.system)} left.</p>
        <label>What <input type="text" id="sr-ext-label" placeholder="spell research, enchanting…" style="width:100%"/></label>
        <label>Karma Pool points <input type="number" id="sr-ext-points" min="1" value="1" style="width:60px"/></label></div>`,
      buttons: [
        { label: 'Commit', action: 'ok', default: true, callback: (_e, _b, d) => { out = { label: d.element.querySelector('#sr-ext-label').value.trim(), points: parseInt(d.element.querySelector('#sr-ext-points').value) || 0 }; } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (out?.points > 0) await actor.commitKarmaPool(out.label, out.points);
  }

  static async _onCompleteKarmaCommitment(_ev, target) {
    await this.actor.completeKarmaCommitment(target.dataset.id);
  }

  /** GM: give back everything spent from the Karma Pool (SR3 p.246). Burned points stay burned. */
  /** An hour has passed: one point of the Magic taken by a spirit or an astral barrier comes back (SR3 p.189); Shift gives all of it. */
  static async _onRegainMagic(ev, _target) {
    const left = ev.shiftKey ? 0 : game.sr3e.SR3EActor.tempMagicLoss(this.actor) - 1;
    await this.actor.update({ 'flags.The2ndChumming3e.tempMagicLoss': Math.max(0, left) });
  }

  static async _onRefreshKarmaPool(_ev, _target) {
    if (!game.user.isGM) return;
    await this.actor.refreshKarmaPool();
  }

  static async _onRollAstralCombat(ev, _target) {
    await this.actor.rollAstralCombat({ physicalDice: ev.shiftKey ?? false });
  }

  static async _onCastWard(_ev, _target) {
    await game.sr3e.SR3EWard.openCastDialog(this.actor);
  }

  static async _onRollAssensing(ev, _target) {
    const actor       = this.actor;
    game.sr3e.SR3EAstralDomains?.warnInterface(actor, 'perception');   // MitS p.31, TODO 652
    const physicalDice = ev.shiftKey ?? false;
    const intVal      = actor.system.attributes?.intelligence?.value ?? 1;
    const rollOptions = await SR3EActorSheet._promptRollOptions(actor, {
      defaultPool: intVal,
      poolNote: 'Intelligence',
      physicalDice,
      rollAttr: 'intelligence',
      astralPerception: true,   // an Astral Perception Test — the Initiate Astral Pool row is always offered (MitS p.58)
    });
    if (!rollOptions) return;
    await actor.rollPool(rollOptions.pool ?? intVal, rollOptions.tn, 'Assensing', {
      ...rollOptions,
      isAssensingRoll: true,
    });
  }

  static async _onToggleFocus(_ev, target) {
    const itemId = target.dataset.itemId;
    const item   = this.actor.items.get(itemId);
    if (!item) return;
    const current = item.system.isFocus ?? false;
    await item.update({ 'system.isFocus': !current, 'system.focusActive': false });
  }

  /* Foci on the Magic tab · TODO 369, SR3 pp.189-191 */
  static async _onSpiritServices(_ev, target) { await SR3EConjuring.open(this.actor, target.dataset.spiritId); }
  static async _onSpiritCall(_ev, target) { await SR3EConjuring.call(this.actor, target.dataset.spiritId); }
  static async _onSpiritStandBy(_ev, target) { await SR3EConjuring.standBy(this.actor, target.dataset.spiritId); }
  static async _onSpiritUncontrolled(_ev, target) { await SR3EConjuring.uncontrolled(this.actor, target.dataset.spiritId); }
  static async _onSpiritRadius(_ev, target) { await SR3EConjuring.radius(this.actor, target.dataset.spiritId); }
  static async _onSpiritBound(_ev, target) { await SR3EConjuring.boundDays(this.actor, target.dataset.spiritId); }
  static async _onSpiritRemoteDone(_ev, target) { await SR3EConjuring.remoteDone(this.actor, target.dataset.spiritId); }
  static async _onPlaceAdd() { await SR3EConjuring.addPlace(this.actor); }
  static async _onPlaceDraw() { await game.sr3e.SR3EMagicPlaces.offer(this.actor, {}); }
  static async _onPlacesOnScene() { await game.sr3e.SR3EMagicPlaces.manage(); }
  static async _onFocusAdd() { await SR3EFoci.add(this.actor); }
  static async _onFocusBond(_ev, target) { await SR3EFoci.setBonded(this.actor, target.dataset.itemId, !!target.checked, Number(target.dataset.stack) || 0); }
  static async _onFocusAttack(_ev, target) { await SR3EFoci.attack(this.actor, target.dataset.itemId); }   // SR3 p.176, TODO 428
  static async _onFocusAddiction() { await SR3EFoci.addictionTest(this.actor); }   // MitS p.45
  static async _onAnchorLink(_ev, t) { await game.sr3e.SR3EAnchoring.link(this.actor, t.dataset.itemId); }
  static async _onAnchorTrigger(_ev, t) { await game.sr3e.SR3EAnchoring.trigger(this.actor, t.dataset.itemId); }
  static async _onAnchorOff(_ev, t) { await game.sr3e.SR3EAnchoring.turnOff(this.actor, t.dataset.itemId); }
  static async _onAnchorDefeated(_ev, t) { await game.sr3e.SR3EAnchoring.defeated(this.actor, t.dataset.itemId); }
  static async _onFocusActive(_ev, target) { await SR3EFoci.setActive(this.actor, target.dataset.itemId, !!target.checked); }

  static async _onToggleFocusActive(_ev, target) {
    const itemId = target.dataset.itemId;
    const item   = this.actor.items.get(itemId);
    if (!item) return;
    await item.update({ 'system.focusActive': !(item.system.focusActive ?? false) });
  }

  /**
   * Put an item into storage or take it out — the whole thing, or part of a stack · TODO 113.
   *
   * ⚠ A stack (gear/thrown/projectile `quantity`, ammunition `rounds` or `reloads`) of more than one asks
   * HOW MANY. Moving part of it splits the stack; landing on an identical stack already on the
   * other side (`SR3EActor.stackKey`) merges into it instead of duplicating. Reported in play:
   * 10 stim patches in storage and no way to take out two. The arithmetic is the pure
   * `SR3EActor.planStackMove`.
   */
  static async _onToggleStored(_ev, target) {
    const actor  = this.actor;
    const itemId = target.dataset.itemId;
    const item   = actor.items.get(itemId);
    if (!item) return;

    const SA       = game.sr3e.SR3EActor;
    const storing  = !item.getFlag('The2ndChumming3e', 'stored');
    const field    = SA.stackField(item);
    const have     = field ? Math.max(0, Math.floor(Number(item.system[field]) || 0)) : 0;

    let moving = have;
    if (field && have > 1) {
      moving = await SR3EActorSheet._promptStackCount(item, have, storing);
      if (!moving) return;                                        // cancelled
    }

    // An identical stack already on the destination side is merged into, not duplicated.
    const key  = field ? SA.stackKey(item) : null;
    const dest = field ? actor.items.find(i => i.id !== item.id
      && !!i.getFlag('The2ndChumming3e', 'stored') === storing && SA.stackKey(i) === key) : null;
    const plan = field
      ? SA.planStackMove({ have, moving, target: dest ? { id: dest.id, qty: dest.system[field] } : null })
      : { flipSource: true };

    // Clearing what the item was doing only matters when the item ITSELF leaves the character.
    const leaving = storing && (plan.flipSource || plan.sourceQty === null);
    const actorUpdates = {};
    if (leaving) {
      const sys = actor.system;
      if (sys.equippedArmor     === itemId) actorUpdates['system.equippedArmor']     = '';
      if (sys.equippedMelee     === itemId) actorUpdates['system.equippedMelee']     = '';
      if (sys.activeVCRItemId   === itemId) actorUpdates['system.activeVCRItemId']   = '';
      if (sys.equippedCyberdeck === itemId) actorUpdates['system.equippedCyberdeck'] = '';
    }

    const ops = [];
    if (plan.flipSource) {
      const itemUpdates = { 'flags.The2ndChumming3e.stored': storing };
      if (storing) {
        if (item.system.focusActive) itemUpdates['system.focusActive'] = false;
        // Armour put away is taken off (TODO 112) — else it would come back out still worn.
        if (item.type === 'armor') itemUpdates['flags.The2ndChumming3e.worn'] = false;
      }
      ops.push(item.update(itemUpdates));
    } else {
      if (plan.target) ops.push(actor.items.get(plan.target.id).update({ [`system.${field}`]: plan.target.qty }));
      if (plan.createQty) {
        const copy = item.toObject();
        delete copy._id;
        copy.system[field] = plan.createQty;
        copy.flags ??= {};
        copy.flags.The2ndChumming3e = { ...(copy.flags.The2ndChumming3e ?? {}), stored: storing, worn: false };
        ops.push(actor.createEmbeddedDocuments('Item', [copy]));
      }
      if (plan.sourceQty === null) ops.push(item.delete());
      else ops.push(item.update({ [`system.${field}`]: plan.sourceQty }));
    }
    if (Object.keys(actorUpdates).length) ops.push(actor.update(actorUpdates));
    await Promise.all(ops);
  }

  /** How many of a stack to move · TODO 113. Resolves to a count, or null if cancelled. */
  static async _promptStackCount(item, have, storing) {
    let count = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${storing ? 'Put into storage' : 'Take out of storage'} — ${item.name}` },
      content: `
        <div style="display:flex;align-items:center;gap:8px;padding:6px 0">
          <label for="sr-stack-count">How many?</label>
          <input type="number" id="sr-stack-count" value="${have}" min="1" max="${have}" style="width:64px"/>
          <span style="color:var(--sr-muted)">of ${have}</span>
        </div>`,
      render: (_event, dialog) => {
        const input = dialog.element.querySelector('#sr-stack-count');
        input?.select();
      },
      buttons: [
        { label: storing ? 'Store' : 'Take out', action: 'move', default: true,
          callback: (_e, _b, dialog) => {
            const n = Math.floor(Number(dialog.element.querySelector('#sr-stack-count')?.value) || 0);
            count = Math.min(have, Math.max(0, n)) || null;
          } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    return count;
  }

  static async _onEquipMelee(ev, target) {
    const actor  = this.actor;
    const itemId = target.dataset.itemId;
    const current = actor.system.equippedMelee;
    const RW = game.sr3e.ReadyWeapon;
    const item = actor.items.get(itemId);
    // Equipping puts the weapon in hand (TODO 49) — a Ready Weapon, a Simple Action; unequipping leaves it where it is.
    const ready = current === itemId ? null : RW.equipUpdate(item, true);
    if (ready) {
      game.sr3e.SR3EActionLedger?.begin(actor);
      await item.update(RW.readyUpdate(item, actor.system.attributes?.quickness?.value));
      game.sr3e.SR3EActionLedger?.charge(actor, 'readyWeapon', item.name);
    }
    await actor.update({ 'system.equippedMelee': current === itemId ? '' : itemId });
  }

  /**
   * Put a piece of armour on, or take it off · TODO 112.
   *
   * ⚠ A TOGGLE PER PIECE, not a single slot. This used to write the one `system.equippedArmor`
   * id, so wearing a helmet took the coat off — reported in play, and SR3 p.285 allows both.
   * Worn state is the item's `worn` flag; the legacy field is cleared when its item comes off so
   * the two can never disagree about a piece.
   */
  static async _onEquipArmor(ev, target) {
    const actor  = this.actor;
    const itemId = target.dataset.itemId;
    const item   = actor.items.get(itemId);
    if (!item) return;
    const isWorn = game.sr3e.SR3EActor.wornArmorItems(actor).some(i => i.id === itemId);
    const ops = [item.setFlag('The2ndChumming3e', 'worn', !isWorn)];
    if (isWorn && actor.system.equippedArmor === itemId) ops.push(actor.update({ 'system.equippedArmor': '' }));
    await Promise.all(ops);
  }

  /** Put vision gear on or take it off (goggles, shades, helmets) — its sense reaches the token · TODO 299. */
  static async _onWearGear(ev, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    if (item) await item.setFlag('The2ndChumming3e', 'worn', !item.getFlag('The2ndChumming3e', 'worn'));
  }

  static async _onApplyDamage(ev, target) {
    const track  = target.dataset.track;
    const amount = parseInt(target.dataset.amount);
    const w      = this.actor.system.wounds ?? {};
    const updates = {};

    const trackCur = w[track]?.value ?? 0;
    const trackMax = w[track]?.max   ?? 10;
    const trackNew = Math.min(trackMax, trackCur + amount);
    let   spill    = (trackCur + amount) - trackMax; // boxes that didn't fit

    updates[`system.wounds.${track}.value`] = trackNew;

    if (spill > 0) {
      if (track === 'stun') {
        // Stun overflow cascades into physical
        const physCur = w.physical?.value ?? 0;
        const physMax = w.physical?.max   ?? 10;
        const physNew = Math.min(physMax, physCur + spill);
        spill = (physCur + spill) - physMax;
        updates['system.wounds.physical.value'] = physNew;
      }
      // Physical overflow (or stun→physical that also overflows) → overflow box
      if (spill > 0) {
        updates['system.wounds.overflow.value'] = (w.overflow?.value ?? 0) + spill;
      }
    }

    await this.actor.update(updates);
  }

  static async _onHealDamage(ev, target) {
    const track = target.dataset.track;
    const w     = this.actor.system.wounds ?? {};

    if (track === 'physical') {
      // Drain overflow before healing physical boxes (mirrors the damage cascade in reverse)
      const overflow = w.overflow?.value ?? 0;
      if (overflow > 0) {
        await this.actor.update({ 'system.wounds.overflow.value': overflow - 1 });
      } else {
        await this.actor.update({ 'system.wounds.physical.value': Math.max(0, (w.physical?.value ?? 0) - 1) });
      }
    } else {
      await this.actor.update({ [`system.wounds.${track}.value`]: Math.max(0, (w[track]?.value ?? 0) - 1) });
    }
  }

  /* ------------------------------------------------------------------ */
  /*  Cyber tab handlers                                                 */
  /* ------------------------------------------------------------------ */

  static async _onClearVCR(_ev, _target) {
    await this.actor.update({ 'system.activeVCRItemId': '' });
  }

  static async _onIvisTest(_ev, _target) {
    return game.sr3e.SR3EMIJI?.openIVIS(this.actor);
  }

  static async _onIvisSpend(_ev, _target) {
    const cur = this.actor.system.ew?.ivisPool?.value ?? 0;
    if (cur <= 0) return;
    await this.actor.update({ 'system.ew.ivisPool.value': cur - 1 });
  }

  static async _onIvisClear(_ev, _target) {
    await this.actor.update({ 'system.ew.ivisPool.value': 0, 'system.ew.ivisPool.max': 0 });
  }

  static async _onEquipCyberdeck(ev, target) {
    const actor = this.actor;
    let itemId = target.dataset.itemId;

    // If sentinel, read the select element in the tab
    if (itemId === '__select__') {
      const select = target.closest('.tab')?.querySelector('#sr-deck-select');
      itemId = select?.value ?? '';
    }
    const current = actor.system.equippedCyberdeck ?? '';
    await actor.update({ 'system.equippedCyberdeck': current === itemId ? '' : itemId });
  }

  static async _onSetOrthoAlertLevel(_ev, target) {
    const level   = target.dataset.level;
    const current = this.actor.system.orthodoxRunState?.alertLevel ?? 'none';
    await this.actor.update({ 'system.orthodoxRunState.alertLevel': current === level ? 'none' : level });
  }

  static async _onSetOrthoHost(_ev, _target) {
    const actor   = this.actor;
    const hosts   = game.actors.filter(a => a.type === 'host' && game.sr3e.isLiveActor(a));
    if (!hosts.length) { ui.notifications.warn('No host actors found.'); return; }
    const opts    = hosts.map(h => `<option value="${h.id}">${h.name}</option>`).join('');
    let chosen    = null, chosenMode = '';
    // The mode is chosen HERE, as Defragged's activation does — only VR-Hot uses Matrix Initiative (MDF p.10), so a logon that
    // leaves it blank would quietly give the decker meat-world Initiative. Defaults to the mode already set, else VR-Hot.
    const current = actor.system.matrixUserMode ?? '';
    const modeOpts = [['TRM', 'Tortoise'], ['AR', 'AR'], ['VR-Cold', 'VR-Cold'], ['VR-Hot', 'VR-Hot']]
      .map(([v, l]) => `<option value="${v}"${v === OrthodoxMode.modeFor('', current) ? ' selected' : ''}>${l}</option>`).join('');
    await foundry.applications.api.DialogV2.wait({
      window: { title: 'Log On To Host' },
      content: `<label style="display:flex;align-items:center;gap:8px;margin:8px 0">
        Host: <select id="ortho-host-sel" style="flex:1">${opts}</select>
      </label>
      <label style="display:flex;align-items:center;gap:8px;margin:8px 0" title="Only VR-Hot uses Matrix Initiative; the other modes use the decker's own Initiative (MDF p.10).">
        User mode: <select id="ortho-mode-sel" style="flex:1">${modeOpts}</select>
      </label>`,
      buttons: [
        { label: 'Log On', action: 'ok', default: true,
          callback: (_e, _b, dlg) => {
            chosen = dlg.element.querySelector('#ortho-host-sel')?.value;
            chosenMode = dlg.element.querySelector('#ortho-mode-sel')?.value;
          } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!chosen) return;
    await actor.update({ ...OrthodoxMode.logOnUpdate(chosen, chosenMode, current), 'flags.The2ndChumming3e.-=traced': null, 'flags.The2ndChumming3e.-=scoutDice': null });   // a new run is untraced (TODO 404), and unscouted (TODO 430)
  }

  static async _onClearOrthoHost(_ev, _target) {
    // Log off ends the run, so the mode goes with it (Defragged's does the same) — otherwise a decker out of the Matrix keeps
    // Matrix Initiative and the VR status icon.
    await this.actor.update({ ...OrthodoxMode.logOffUpdate(), 'flags.The2ndChumming3e.-=traced': null, 'flags.The2ndChumming3e.-=scoutDice': null });
  }

  static async _onRollOrthodoxSystemTest(_ev, _target) {
    await this.actor.rollOrthodoxSystemTest();
  }

  static async _onRollOrthodoxCybercombat(_ev, _target) {
    await this.actor.rollOrthodoxCybercombat();
  }

  static async _onRollOrthodoxManeuver(_ev, _target) {
    await game.sr3e.SR3EOrthoCyber.maneuver(this.actor);
  }

  static async _onToggleOrthoMatrixCM(_ev, target) {
    const cur = this.actor.system.orthodoxMatrixCM?.value ?? 0;
    // data-box: individual box index (1-10); data-amount: L/M/S/D or heal (-1)
    let newVal;
    if (target.dataset.box) {
      const box = parseInt(target.dataset.box);
      newVal = cur >= box ? box - 1 : box;
    } else {
      const amount = parseInt(target.dataset.amount);
      newVal = amount < 0 ? Math.max(0, cur + amount) : Math.min(10, cur + amount);
    }
    newVal = Math.max(0, Math.min(10, newVal));
    await this.actor.update({ 'system.orthodoxMatrixCM.value': newVal });
  }

  static async _onAddOrthodoxCyberdeck() {
    const actor = this.actor;
    // Gather from every pack declaring cyberdeck items, not just the system's own —
    // sourcebook modules ship their own packs and a fixed pack id would ignore them.
    const docs = await game.sr3e.SR3EItem._documentsOfType('cyberdeck');
    if (!docs.length) {
      ui.notifications.warn('No cyberdecks found in any compendium — check that the core rulebook is enabled in Configure Source Books, or enable a sourcebook module that provides them.');
      return;
    }

    const rowsHtml = docs.map((d, i) => {
      const mpcp  = d.system.attributes?.mpcp?.base ?? 0;
      const mem   = d.system.attributes?.memory?.total ?? 0;
      const io    = d.system.attributes?.dataTransferRate?.value ?? 0;
      const odm   = d.system.modules?.find(m => m._odmType === 'orthodox') ?? {};
      const hard  = odm.hardening ?? 0;
      const resp  = odm.responseIncrease ?? 0;
      const cost  = (d.system.cost ?? 0).toLocaleString();
      return `
        <div class="sk-row" data-idx="${i}" data-search="${d.name.toLowerCase()}"
          style="padding:5px 8px;cursor:pointer;border-bottom:1px solid var(--sr-border);
                 display:grid;grid-template-columns:1fr 36px 60px 48px 36px 36px 72px;
                 align-items:center;gap:4px;font-size:12px">
          <span style="font-weight:500">${d.name}</span>
          <span style="color:var(--sr-accent);text-align:center" title="MPCP">${mpcp}</span>
          <span style="color:var(--sr-muted);text-align:center" title="Active Memory">${mem} Mp</span>
          <span style="color:var(--sr-muted);text-align:center" title="I/O Speed">${io}</span>
          <span style="color:var(--sr-muted);text-align:center" title="Hardening">${hard}</span>
          <span style="color:var(--sr-muted);text-align:center" title="Response+">${resp}</span>
          <span style="color:var(--sr-dim);text-align:right" title="Cost">¥${cost}</span>
        </div>`;
    }).join('');

    let selectedIdx = null;
    const wireDialog = (_app, html) => {
      const filter = html.querySelector('#odm-deck-filter');
      const rows   = html.querySelectorAll('.sk-row');
      const idxIn  = html.querySelector('#odm-deck-idx');
      filter.addEventListener('input', () => {
        const q = filter.value.toLowerCase();
        rows.forEach(r => { r.style.display = (!q || r.dataset.search.includes(q)) ? '' : 'none'; });
      });
      filter.addEventListener('keydown', e => { if (e.key === 'Enter') e.preventDefault(); });
      rows.forEach(r => {
        r.addEventListener('click', () => {
          rows.forEach(rr => rr.style.background = '');
          r.style.background = 'color-mix(in srgb,var(--sr-accent) 20%,transparent)';
          idxIn.value = r.dataset.idx;
        });
      });
      requestAnimationFrame(() => filter.focus());
    };

    await foundry.applications.api.DialogV2.wait({
      render: (_event, dialog) => wireDialog(dialog, dialog.element),
      window: { title: 'Browse Orthodox SR3 Cyberdecks' },
      position: { width: 560 },
      content: `
        <div style="padding:4px 0">
          <input id="odm-deck-filter" type="text" placeholder="Filter by name…"
            style="width:100%;margin-bottom:6px"/>
          <div style="display:grid;grid-template-columns:1fr 36px 60px 48px 36px 36px 72px;
                      padding:2px 8px;font-size:10px;color:var(--sr-muted);gap:4px;margin-bottom:2px">
            <span>Model</span><span style="text-align:center">MPCP</span>
            <span style="text-align:center">Act.Mem</span><span style="text-align:center">I/O</span>
            <span style="text-align:center" title="Hardening">Hard.</span>
            <span style="text-align:center" title="Response Increase">Resp+</span>
            <span style="text-align:right">Cost ¥</span>
          </div>
          <div style="max-height:340px;overflow-y:auto;border:1px solid var(--sr-border);border-radius:var(--r)">
            ${rowsHtml}
          </div>
          <input type="hidden" id="odm-deck-idx" value=""/>
          <p style="font-size:11px;color:var(--sr-muted);margin:6px 0 0">
            Selecting a deck fills in your Matrix tab stats (MPCP, Memory, I/O, Hardening, Response Increase).
          </p>
        </div>`,
      buttons: [
        { label: 'Load Stats', action: 'load', default: true,
          callback: (_e, _b, d) => {
            const v = d.element.querySelector('#odm-deck-idx')?.value;
            selectedIdx = (v !== '' && v != null) ? parseInt(v) : null;
          } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });

    if (selectedIdx == null || isNaN(selectedIdx)) return;
    const doc = docs[selectedIdx];
    if (!doc) return;

    const mpcp  = doc.system.attributes?.mpcp?.base ?? 0;
    const mem   = doc.system.attributes?.memory?.total ?? 0;
    const io    = doc.system.attributes?.dataTransferRate?.value ?? 0;
    const odm   = doc.system.modules?.find(m => m._odmType === 'orthodox') ?? {};

    await actor.update({
      'system.orthodoxDeck.deckModel':       doc.name,
      'system.orthodoxDeck.mccp':            mpcp,
      'system.orthodoxDeck.activeMemory':    mem,
      'system.orthodoxDeck.storageMemory':   odm.storageMemory   ?? 0,
      'system.orthodoxDeck.ioSpeed':         io,
      'system.orthodoxDeck.hardening':       odm.hardening       ?? 0,
      'system.orthodoxDeck.responseIncrease': odm.responseIncrease ?? 0,
    });
    ui.notifications.info(`${actor.name}: deck stats loaded from ${doc.name}.`);
  }

  static async _onAddOrthodoxProgram() {
    const actor = this.actor;
    // See _onAddOrthodoxCyberdeck — aggregate across packs so module content is included.
    const docs = await game.sr3e.SR3EItem._documentsOfType('program');
    if (!docs.length) {
      ui.notifications.warn('No programs found in any compendium — check that the core rulebook is enabled in Configure Source Books, or enable a sourcebook module that provides them.');
      return;
    }

    const CAT_LABELS = { utility: 'Utility', comms: 'Comms', attack: 'Attack', defense: 'Defense' };
    const CAT_COLORS = { utility: 'var(--sr-accent)', comms: 'var(--sr-muted)', attack: 'var(--sr-red)', defense: 'var(--sr-green)' };

    const rowsHtml = docs.map((d, i) => {
      const cat  = d.system.category ?? 'utility';
      const mult = d.system.multiplier ?? 0;
      return `
        <div class="sk-row" data-idx="${i}" data-search="${d.name.toLowerCase()} ${cat}"
          style="padding:5px 8px;cursor:pointer;border-bottom:1px solid var(--sr-border);
                 display:grid;grid-template-columns:1fr 72px 36px 80px;
                 align-items:center;gap:6px;font-size:12px">
          <span style="font-weight:500">${d.name}</span>
          <span style="color:${CAT_COLORS[cat] ?? 'var(--sr-muted)'};font-size:10px">${CAT_LABELS[cat] ?? cat}</span>
          <span style="color:var(--sr-muted);text-align:center" title="Size multiplier">×${mult}</span>
          <span style="color:var(--sr-dim);font-size:10px" title="Active memory at rating 1">1: ${mult} Mp · 4: ${16 * mult} Mp</span>
        </div>`;
    }).join('');

    let selectedIdx = null;
    const wireDialog = (_app, html) => {
      const filter = html.querySelector('#odm-prog-filter');
      const rows   = html.querySelectorAll('.sk-row');
      const idxIn  = html.querySelector('#odm-prog-idx');
      filter.addEventListener('input', () => {
        const q = filter.value.toLowerCase();
        rows.forEach(r => { r.style.display = (!q || r.dataset.search.includes(q)) ? '' : 'none'; });
      });
      filter.addEventListener('keydown', e => { if (e.key === 'Enter') e.preventDefault(); });
      rows.forEach(r => {
        r.addEventListener('click', () => {
          rows.forEach(rr => rr.style.background = '');
          r.style.background = 'color-mix(in srgb,var(--sr-accent) 20%,transparent)';
          idxIn.value = r.dataset.idx;
        });
      });
      requestAnimationFrame(() => filter.focus());
    };

    await foundry.applications.api.DialogV2.wait({
      render: (_event, dialog) => wireDialog(dialog, dialog.element),
      window: { title: 'Browse Orthodox SR3 Programs' },
      position: { width: 460 },
      content: `
        <div style="padding:4px 0">
          <input id="odm-prog-filter" type="text" placeholder="Filter by name or category…"
            style="width:100%;margin-bottom:6px"/>
          <div style="display:grid;grid-template-columns:1fr 72px 36px 80px;
                      padding:2px 8px;font-size:10px;color:var(--sr-muted);gap:6px;margin-bottom:2px">
            <span>Program</span><span>Category</span>
            <span style="text-align:center">Mult.</span>
            <span>Mem at Rtg 1 / 4</span>
          </div>
          <div style="max-height:360px;overflow-y:auto;border:1px solid var(--sr-border);border-radius:var(--r)">
            ${rowsHtml}
          </div>
          <input type="hidden" id="odm-prog-idx" value=""/>
          <p style="font-size:11px;color:var(--sr-muted);margin:6px 0 0">
            Program added at rating 0 — set the rating after adding. Mem = Rating² × Multiplier Mp.
          </p>
        </div>`,
      buttons: [
        { label: 'Add to Sheet', action: 'add', default: true,
          callback: (_e, _b, d) => {
            const v = d.element.querySelector('#odm-prog-idx')?.value;
            selectedIdx = (v !== '' && v != null) ? parseInt(v) : null;
          } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });

    if (selectedIdx == null || isNaN(selectedIdx)) return;
    const doc = docs[selectedIdx];
    if (!doc) return;

    // Don't add duplicates
    const existing = actor.items.find(i => i.type === 'program' && i.name === doc.name);
    if (existing) {
      ui.notifications.warn(`${doc.name} is already on this character.`);
      return;
    }

    await actor.createEmbeddedDocuments('Item', [doc.toObject()]);
  }

  /** 🔎 Data search · Matrix pp.129-131 (TODO 441), both rulesets. */
  static async _onDataSearch() {
    await game.sr3e.SR3EDataSearch.open(this.actor);
  }

  _dataSearchButton() {
    return `<div style="margin-bottom:6px"><button type="button" class="btn-xs" data-action="dataSearch"
      title="The Search Test: type and area of search, target number, time, fees (Matrix pp.129-131)">🔎 Data search</button></div>`;
  }

  static async _onSetMatrixMode(_ev, target) {
    const actor      = this.actor;
    const mode       = target.dataset.mode;
    const current    = actor.system.matrixUserMode ?? '';
    const oldHostId  = actor.system.activeHostId ?? '';

    // Toggle off — clear mode and host
    if (current === mode) {
      if (oldHostId) {
        const oldHost = actorFrom(oldHostId);
        if (oldHost) {
          const users = (oldHost.system.activeUsers ?? []).filter(u => u.actorId !== actor.id);
          await game.sr3e.SR3EQuery.setActor(oldHost, { 'system.activeUsers': users });
        }
      }
      await actor.update({ 'system.matrixUserMode': '', 'system.activeHostId': '' });
      return;
    }

    // Activating — show host selection dialog
    const hostActors = game.actors.filter(a => a.type === 'host' && game.sr3e.isLiveActor(a));

    if (!hostActors.length) {
      ui.notifications.warn('No host actors found. Create a Host actor to enable matrix targeting.');
      if (mode === 'VR-Cold' || mode === 'VR-Hot') {
        for (const v of game.actors.filter(a => a.type === 'vehicle' && a.system?.driverActorId === actor.id)) {
          if (v.system?.controlMode === 'vcr') await v.update({ 'system.controlMode': 'rcd' });
        }
      }
      await actor.update({ 'system.matrixUserMode': mode, 'system.activeHostId': '' });
      return;
    }

    const hostOpts = hostActors.map(a =>
      `<option value="${a.id}" ${a.id === oldHostId ? 'selected' : ''}>${a.name} [SR ${a.system.systemRating ?? '?'} / ${a.system.securityTierName ?? 'Green'}]</option>`
    ).join('');

    let hostId    = null;
    let confirmed = false;

    await foundry.applications.api.DialogV2.wait({
      window: { title: `${actor.name}: Enter Matrix — ${mode}` },
      content: `
        <div style="padding:8px 0">
          <p style="margin:0 0 8px;font-size:12px;color:var(--color-text-dark-secondary)">
            Mode: <strong>${mode}</strong> — select the host you are connecting to:
          </p>
          <label style="display:block">
            Host:
            <select id="matrix-host" style="width:100%;margin-top:4px">${hostOpts}</select>
          </label>
        </div>`,
      buttons: [
        {
          label: 'Connect',
          action: 'confirm',
          default: true,
          callback: (_e, _b, dlg) => {
            hostId    = dlg.element.querySelector('#matrix-host')?.value ?? null;
            confirmed = true;
          },
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!confirmed || !hostId) return;

    const updates = { 'system.matrixUserMode': mode, 'system.activeHostId': hostId };

    // Activating VR — auto-deactivate any vehicle VCR
    if (mode === 'VR-Cold' || mode === 'VR-Hot') {
      for (const v of game.actors.filter(a => a.type === 'vehicle' && a.system?.driverActorId === actor.id)) {
        if (v.system?.controlMode === 'vcr') await v.update({ 'system.controlMode': 'rcd' });
      }
    }

    // Remove from old host if switching
    if (oldHostId && oldHostId !== hostId) {
      const oldHost = actorFrom(oldHostId);
      if (oldHost) {
        const users = (oldHost.system.activeUsers ?? []).filter(u => u.actorId !== actor.id);
        await game.sr3e.SR3EQuery.setActor(oldHost, { 'system.activeUsers': users });
      }
    }

    await actor.update(updates);

    // Add to new host's activeUsers list
    if (hostId !== oldHostId) {
      const host = actorFrom(hostId);
      if (host) {
        const existing = host.system.activeUsers ?? [];
        if (!existing.some(u => u.actorId === actor.id)) {
          await game.sr3e.SR3EQuery.setActor(host, {
            'system.activeUsers': [...existing, {
              actorId: actorRef(actor), name: actor.name,
              iconType: 'icon', currentNodeId: null,
              hidden: false, linkLocked: false,
              marks: [], marksFalsified: false,
            }],
          });
        }
      }
    }
  }

  static async _onSetAstralMode(_ev, target) {
    const actor   = this.actor;
    const mode    = target.dataset.mode;
    const current = actor.system.astralMode ?? '';
    const next    = current === mode ? '' : mode;
    // A shift of perception is a Simple Action (SR3 p.107, TODO 373) — charged in the actor's phase, never refused.
    const shifts = AstralPerception.shiftsPerception(current, next);
    if (shifts) game.sr3e.SR3EActionLedger?.begin(actor);
    await actor.update({ 'system.astralMode': next });
    if (shifts) await game.sr3e.SR3EActionLedger?.charge(actor, 'shiftPerception', 'Shift Perception');
  }

  static async _onChangePosition(_ev, _target) {
    await game.sr3e.SR3EActor.changePosition(this.actor);
  }

  /** Athletics (Running) — extra Quickness for a phase (SR3 p.108, TODO 390). */
  static async _onSprintRun(_ev, _target) {
    await game.sr3e.SR3EActor.sprint(this.actor);
  }

  /** The free melee attack on a character who passes by (SR3 p.108, TODO 390). */
  static async _onInterceptPasser(_ev, _target) {
    await game.sr3e.SR3EActor.intercept(this.actor);
  }

  static async _onAstralHour(_ev, target) {
    await SR3EAstralDomains.stepHour(this.actor, Number(target.dataset.delta));
  }

  static async _onToggleFullDefense(_ev, _target) {
    await this.actor.toggleFullDefense();
  }

  static async _onResetRecoil(_ev, _target) {
    await this.actor.resetRecoil();
    ui.notifications.info('Recoil counter reset.');
  }

  static async _onReloadWeapon(_ev, target) {
    const weapon = this.actor.items.get(target.dataset.itemId);
    if (!weapon) return;
    await weapon.reload();
  }

  static async _onUnloadWeapon(_ev, target) {
    const weapon = this.actor.items.get(target.dataset.itemId);
    if (!weapon) return;
    await weapon.unload();
  }

  static async _onRollCybercombat(_ev, _target) {
    await this.actor.rollCybercombat();
  }

  static async _onRollHackingAction(_ev, _target) {
    await this.actor.rollHackingAction();
  }

  /** A tick on the Orthodox interface row: flips what is shown (which may be a pre-tick from an item) and saves it. */
  static async _onToggleAsist(_ev, target) {
    const key = target.dataset.key;
    if (!this.isEditable || !key) return;
    await this.actor.update({ [`system.orthodoxDeck.${key}`]: !OrthodoxAsist.flagsOf(this.actor)[key] });
  }

  static async _onRollDumpshock(_ev, _target) {
    await this.actor.rollDumpshock();
  }

  static async _onRollProgram(ev, target) {
    const itemId = (target ?? ev.currentTarget).dataset.itemId;
    const item   = this.actor.items.get(itemId);
    if (!item) return;
    await this.actor.rollProgram(item, { physicalDice: ev.shiftKey ?? false });
  }

  static async _onRollSlotProgram(ev, target) {
    const actor  = this.actor;
    const deckId = target.dataset.deckId;
    const slot   = parseInt(target.dataset.slot);
    const deck   = actor.items.get(deckId);
    if (!deck) return;
    const entry = (deck.system.utilitySlotsArray ?? []).find(s => s.slot === slot);
    if (!entry?.utility) return;
    const u = entry.utility;
    // Use currentRating so degraded programs roll at their degraded value
    const synthetic = { id: null, name: u.name, system: { category: u.category ?? '', multiplier: u.multiplier ?? 0, rating: u.currentRating ?? u.rating ?? 0 } };
    await actor.rollProgram(synthetic, { physicalDice: ev.shiftKey ?? false });
  }

  /** ↻ Reload a program tar IC crashed or corrupted (SR3 p.228-230, TODO 372). Warns, never refuses. */
  static async _onReloadProgram(_ev, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    if (!item) return;
    if (item.system.tarState === 'corrupted' && this.actor.system.orthodoxRunState?.currentHostId) {
      ui.notifications.warn(`${item.name} was corrupted: the book wants a jack-out and an outside copy first (SR3 p.229).`);
    }
    await item.update({ 'system.tarState': '' });
  }

  static async _onRefreshHackingPool(_ev, _target) {
    await this.actor.refreshHackingPool();
  }

  static async _onUseNodePrompt(_ev, target) {
    let promptData;
    try { promptData = JSON.parse(target.dataset.prompt ?? '{}'); } catch { promptData = {}; }
    const nodeId = target.dataset.nodeId ?? '';
    await this.actor.rollNodePrompt(promptData, nodeId);
  }

  static async _onRemoveMatrixMark(_ev, target) {
    const nodeId = target.dataset.nodeId ?? '';
    if (!nodeId) return;
    const marks = (this.actor.system.matrixMarks ?? []).filter(m => m !== nodeId);
    await this.actor.update({ 'system.matrixMarks': marks });
  }

  static async _onAddMatrixMark(_ev, _target) {
    const actor = this.actor;
    const nodes = actorFrom(actor.system.activeHostId ?? '')?.system?.nodes ?? [];
    if (!nodes.length) { ui.notifications.warn('No host nodes found — connect to a host first.'); return; }
    const nodeOpts = nodes.map(n => `<option value="${n.id}">${n.abbreviation ?? n.name}</option>`).join('');
    let nodeId = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: 'Add Matrix Mark' },
      content: `<div style="padding:8px 0"><label>Node: <select id="mark-node" style="width:100%;margin-top:4px">${nodeOpts}</select></label></div>`,
      buttons: [
        { label: 'Add Mark', action: 'confirm', default: true, callback: (_e, _b, dlg) => { nodeId = dlg.element.querySelector('#mark-node')?.value; } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!nodeId) return;
    const marks = [...new Set([...(actor.system.matrixMarks ?? []), nodeId])];
    await actor.update({ 'system.matrixMarks': marks });
  }

  static async _onEjectSlot(_ev, target) {
    const actor  = this.actor;
    const deckId = target.dataset.deckId;
    const slot   = parseInt(target.dataset.slot);
    const deck   = actor.items.get(deckId);
    if (!deck) return;

    const slots = foundry.utils.deepClone(deck.system.utilitySlotsArray ?? []);
    const idx   = slots.findIndex(s => s.slot === slot);
    if (idx !== -1) {
      slots[idx] = { slot, burned: slots[idx].burned ?? false };
    }
    const memUsed = slots.reduce((sum, s) => sum + (s.utility?.sizeMp ?? 0), 0);
    await deck.update({ 'system.utilitySlotsArray': slots, 'system.attributes.memory.used': memUsed });
  }

  static async _onToggleBurnSlot(_ev, target) {
    const actor  = this.actor;
    const deckId = target.dataset.deckId;
    const slot   = parseInt(target.dataset.slot);
    const deck   = actor.items.get(deckId);
    if (!deck) return;

    const slots = foundry.utils.deepClone(deck.system.utilitySlotsArray ?? []);
    const idx   = slots.findIndex(s => s.slot === slot);
    if (idx !== -1) {
      slots[idx].burned = !slots[idx].burned;
    } else {
      slots.push({ slot, burned: true });
    }
    await deck.update({ 'system.utilitySlotsArray': slots });
  }

  /* ------------------------------------------------------------------ */
  /*  Vehicle tab handlers                                               */
  /* ------------------------------------------------------------------ */

  static async _onOpenVehicle(_ev, target) {
    const actor = actorFrom(target.dataset.actorId);
    actor?.sheet.render({ force: true });
  }

  static async _onOpenHost(_ev, target) {
    const actor = actorFrom(target.dataset.actorId);
    actor?.sheet.render({ force: true });
  }

  /**
   * Create, or link, a vehicle for this character · TODO 71
   *
   * ⚠ **Every write here relays through the GM.** `Actor.create` needs `ACTOR_CREATE`, which
   * the base Player role does not have, so this button rendered for everyone and threw for
   * everyone but the GM — the last authoritative write in the system still running on the
   * clicking client. `sr3e.vehicle.create` / `sr3e.vehicle.link` are the intent verbs.
   *
   * ⚠ **Linking an EXISTING vehicle is the option that was missing entirely.** The dialog only
   * ever offered "blank" or "from a compendium", so a GM who had already built the team's
   * Bulldog could not hand it to the rigger from the rigger's sheet at all. The link lives on
   * the vehicle (`system.driverActorId`), so the only route was to open the vehicle and set its
   * driver there — which is why this read as broken rather than inverted.
   */
  static async _onCreateLinkVehicle(_ev, _target) {
    const actor = this.actor;

    /* Existing world vehicles, minus the ones already driven by this character and minus
     * compendium templates (the `preCreateActor` hook flags those so they stay out of
     * targeting and selection dialogs — see CLAUDE.md). */
    const existing = game.actors
      .filter(a => a.type === 'vehicle'
                && game.sr3e.isLiveActor(a)
                && a.system?.driverActorId !== actor.id)
      .sort((a, b) => a.name.localeCompare(b.name));
    const existingOpts = existing.length
      ? `<optgroup label="Link an existing vehicle">${existing
          .map(a => `<option value="link|${a.id}">${a.name}</option>`).join('')}</optgroup>`
      : '';

    // Compendium entries, grouped by pack.
    const packGroups = [];
    // Only books the GM has switched on (SR3ESourceBooks.packAllowed) — a disabled book's entries
    // must not be offered here (tests/pack-reads.test.mjs).
    for (const pack of game.packs.filter(p => p.metadata.type === 'Actor'
        && (game.sr3e?.SR3ESourceBooks?.packAllowed(p) ?? true))) {
      const entries = PackRepair.usable(await pack.getIndex()).filter(e => e.type === 'vehicle');
      if (!entries.length) continue;
      const opts = entries
        .map(e => `<option value="pack|${pack.collection}|${e._id}">${e.name}</option>`).join('');
      packGroups.push(`<optgroup label="${pack.metadata.label}">${opts}</optgroup>`);
    }

    let source = null;
    let name   = null;
    let ok     = false;

    await foundry.applications.api.DialogV2.wait({
      window: { title: 'Add a Vehicle' },
      content: `
        <div style="padding:8px 0">
          <label style="display:block;margin-bottom:6px">Source:
            <select id="veh-src" style="width:100%;margin-top:4px">
              ${existingOpts}
              <option value="">— Create blank —</option>
              ${packGroups.join('')}
            </select>
          </label>
          <div id="veh-blank" style="margin-top:6px">
            <label>Name:
              <input id="veh-name" type="text" value="New Vehicle" style="width:100%;margin-top:4px"/>
            </label>
          </div>
        </div>`,
      buttons: [
        { label: 'Add', action: 'add', default: true,
          callback: (_e, _b, d) => {
            ok     = true;
            source = d.element.querySelector('#veh-src')?.value ?? '';
            name   = d.element.querySelector('#veh-name')?.value.trim() || 'New Vehicle';
          } },
        { label: 'Cancel', action: 'cancel' },
      ],
      /* ⚠ A `render` callback, NOT the inline `onchange="document.getElementById(…)"` this
       * dialog used to carry — inline handlers reaching for `document` do not work in the
       * ApplicationV2 rendering context (CLAUDE.md). Per-dialog, so two of these open at once
       * cannot cross-wire. */
      render: (_event, dialog) => {
        const el    = dialog.element;
        const src   = el.querySelector('#veh-src');
        const blank = el.querySelector('#veh-blank');
        const sync  = () => { if (blank) blank.style.display = src.value ? 'none' : 'block'; };
        src?.addEventListener('change', sync);
        sync();
      },
    });

    if (!ok) return;

    const { SR3EQuery } = game.sr3e;
    let result;
    try {
      if (source?.startsWith('link|')) {
        result = await SR3EQuery.asGM('sr3e.vehicle.link',
          { vehicleId: source.slice(5), driverActorId: actor.id });
      } else {
        result = await SR3EQuery.asGM('sr3e.actor.create', {
          driverActorId: actor.id,
          // 'pack|<collection>|<docId>' → the verb wants '<collection>|<docId>'.
          source: source?.startsWith('pack|') ? source.slice(5) : null,
          name:   source ? null : name,
        });
      }
    } catch (err) {
      console.error('SR3E | vehicle create/link failed:', err);
      ui.notifications.error('Could not add the vehicle — is a GM connected?');
      return;
    }
    if (!result?.uuid) return;

    /* ⚠ Re-render THIS sheet. The vehicle list is built from `game.actors`, and the actor that
     * changed is the vehicle, not this character — so nothing would otherwise tell this sheet
     * to redraw and the new row would not appear until the next unrelated render. */
    this.render(false);

    // Opening the sheet is a convenience the GM gets; a player may not own it yet on their
    // client at the instant the query returns.
    const created = await fromUuid(result.uuid);
    if (created?.isOwner) created.sheet.render(true);
  }

  /**
   * Link a contact to one of the statted archetypes · TODO 83
   *
   * `sr3e-mr-johnsons-contacts` ships 62 fully-statted archetypes — Bookie, Fence, Shark
   * Lawyer, Yakuza Elder — and until now **nothing pointed at them**. The `contact` item's
   * `archetype` was free text a GM typed, so the pack was a directory you had to browse by
   * hand and re-type from.
   *
   * ⚠ **Reads every Actor pack, not just the Little Black Book one.** A GM's own archetype
   * pack, or a future book's, should be linkable the same way. The Book's pack simply happens
   * to be the one that ships.
   *
   * ⚠ **Fills the free-text `archetype` only when it is BLANK.** A GM who typed "Bartender who
   * owes me" and links it to the Club Owner stat block keeps their own label; overwriting it
   * would be the system arguing with them.
   */
  static async _onLinkArchetype(_ev, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    if (!item) return;

    const entries = [];
    // Only books the GM has switched on (SR3ESourceBooks.packAllowed) — a disabled book's entries
    // must not be offered here (tests/pack-reads.test.mjs).
    for (const pack of game.packs.filter(p => p.metadata.type === 'Actor'
        && (game.sr3e?.SR3ESourceBooks?.packAllowed(p) ?? true))) {
      for (const e of PackRepair.usable(await pack.getIndex())) {
        if (e.type !== 'character' && e.type !== 'npc') continue;
        entries.push({ uuid: `Compendium.${pack.collection}.${e._id}`,
                       name: e.name, pack: pack.metadata.label });
      }
    }
    if (!entries.length) {
      ui.notifications.warn('SR3E: no actor compendiums to link to.');
      return;
    }
    entries.sort((a, b) => a.name.localeCompare(b.name));

    const current = item.system.archetypeUuid ?? '';
    let chosen = null, ok = false;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `Link Archetype — ${item.name}` },
      content: `
        <div style="padding:8px 0">
          <input id="arch-filter" type="text" placeholder="Type to filter…" style="width:100%;margin-bottom:6px"/>
          <select id="arch-sel" size="16" style="width:100%;height:360px">
            <option value="">— none —</option>
            ${entries.map(e => `<option value="${e.uuid}" data-search="${e.name.toLowerCase()}"
              ${e.uuid === current ? 'selected' : ''}>${e.name}  ·  ${e.pack}</option>`).join('')}
          </select>
        </div>`,
      buttons: [
        { label: 'Link', action: 'link', default: true,
          callback: (_e, _b, d) => { ok = true; chosen = d.element.querySelector('#arch-sel')?.value ?? ''; } },
        { label: 'Cancel', action: 'cancel' },
      ],
      // Per-dialog wiring — a global hook would cross-wire two of these. See CLAUDE.md.
      render: (_event, dialog) => {
        const el = dialog.element;
        const f  = el.querySelector('#arch-filter');
        const opts = [...el.querySelectorAll('#arch-sel option')];
        f?.addEventListener('input', () => {
          const q = f.value.toLowerCase();
          opts.forEach(o => {
            if (!o.value) return;                       // keep "— none —" always visible
            o.hidden = !!q && !(o.dataset.search ?? '').includes(q);
          });
        });
        f?.addEventListener('keydown', e => { if (e.key === 'Enter') e.preventDefault(); });
        requestAnimationFrame(() => f?.focus());
      },
    });
    if (!ok) return;

    const changes = { 'system.archetypeUuid': chosen };
    // Fill the label only if the GM has not written one.
    if (chosen && !(item.system.archetype ?? '').trim()) {
      const doc = await fromUuid(chosen);
      if (doc?.name) changes['system.archetype'] = doc.name;
    }
    await item.update(changes);
  }

  /** Meet the contact · TODO 262 — GM only (the button is GM-only too). See `scripts/SR3EMeetContact.js`. */
  static async _onMeetContact(_ev, target) {
    if (!game.user.isGM) return;
    const item = this.actor.items.get(target.dataset.itemId);
    if (!item?.system?.archetypeUuid) return;
    await game.sr3e.SR3EMeetContact.open({ archetypeUuid: item.system.archetypeUuid, contact: item });
  }

  /** Open the NPC a contact was met as, if this user may see it. */
  static async _onOpenContactNpc(_ev, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    const npc = item?.system?.npcUuid ? await fromUuid(item.system.npcUuid) : null;
    if (!npc) { ui.notifications.warn('SR3E: that NPC no longer exists.'); return; }
    if (!npc.testUserPermission(game.user, 'LIMITED')) { ui.notifications.info(`${npc.name}`); return; }
    npc.sheet.render(true);
  }

  /** Open the linked archetype's stat block. */
  static async _onOpenArchetype(_ev, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    const uuid = item?.system?.archetypeUuid;
    if (!uuid) return;
    const doc = await fromUuid(uuid);
    if (!doc) {
      ui.notifications.warn('SR3E: that archetype is no longer available — is its source book enabled?');
      return;
    }
    doc.sheet.render(true);
  }

  /**
   * Remove a vehicle from this character — TODO 107 (reported in play: the only way was the
   * **Auto** button, whose label says something else). Clears the vehicle's pilot and control
   * mode; the vehicle itself stays in the world.
   *
   * ⚠ The write is to the VEHICLE, which a player may not own. An owner writes directly;
   * anyone else goes through the GM's `sr3e.vehicle.link` with an empty driver — which, being
   * an unlink, grants no ownership (CLAUDE.md, *Creating documents*).
   */
  static async _onUnlinkVehicle(_ev, target) {
    const vehicle = actorFrom(target.dataset.actorId);
    if (!vehicle) return;
    if (vehicle.isOwner) {
      await vehicle.update({ 'system.driverActorId': '', 'system.controlMode': '' });
      return;
    }
    try {
      await game.sr3e.SR3EQuery.asGM('sr3e.vehicle.link', { vehicleId: vehicle.id, driverActorId: '' });
    } catch (err) {
      console.error('SR3E | vehicle unlink failed:', err);
      ui.notifications.error('Could not remove the vehicle — is a GM connected?');
    }
  }

  static async _onToggleVehicleMode(_ev, target) {
    const actorId = target.dataset.actorId;
    const mode    = target.dataset.mode;  // 'vcr', 'rcd', or 'auto'
    const vActor  = actorFrom(actorId);
    if (!vActor) return;

    if (mode === 'auto') {
      await vActor.update({ 'system.controlMode': '', 'system.driverActorId': '' });
      return;
    }

    if (mode === 'vcr') {
      // VCR is exclusive — drop other vehicles assigned to this character to RCD
      for (const v of game.actors.filter(a => a.type === 'vehicle' && a.system?.driverActorId === this.actor.id)) {
        if (v.id === actorId) continue;
        if (v.system?.controlMode === 'vcr') await v.update({ 'system.controlMode': 'rcd' });
      }
      // VCR and VR are mutually exclusive
      const matrixMode = this.actor.system.matrixUserMode ?? '';
      if (matrixMode === 'VR-Cold' || matrixMode === 'VR-Hot') {
        await this.actor.update({ 'system.matrixUserMode': '' });
      }
    }

    await vActor.update({ 'system.controlMode': mode });
  }

  /** 👁 Scan for threats (TODO 321) — one Perception Test against each scene token's most visible weapon. */
  static async _onScanThreats(_ev, _target) {
    return game.sr3e.SR3EVisibleThreat.scan(this.actor);
  }

  /** 👁 Concealment (TODO 195) — the GM's list of what this character carries that can be seen. */
  static async _onConcealment(_ev, _target) {
    return game.sr3e.SR3EConcealment.open(this.actor);
  }

  /**
   * A Success Test with no document behind it · TODO 73.
   *
   * Every other roll path hangs off a thing — an attribute, a skill, a weapon — so a GM saying
   * "roll 6 dice against a 4" for a houserule or an improvised stunt left the player with only
   * Foundry's `/r 6d6`, which SUMS the dice: meaningless in a success-counting system.
   *
   * ⚠ **Through `rollPool`, like everything else** — successes, the Rule of Six's interactive
   * explosions, the Rule of One, wound modifiers and physical dice all come with it. A second,
   * simpler roll that printed a different-looking card would leave players unsure which to trust.
   * ⚠ **Reuses `_promptRollOptions`** in its `custom` mode rather than a third dialog.
   * Open Tests (highest die, no TN) are NOT offered — `rollPool` has no such result mode.
   */
  static async _onRollOpenTest() { await game.sr3e.SR3EOpenTest.open(this.actor); }

  static async _onRollSuccessTest(ev, _target) {
    const actor = this.actor;
    actor.prepareDerivedData();
    const r = await SR3EActorSheet._promptRollOptions(actor, {
      defaultPool: 4, physicalDice: ev.shiftKey ?? false, custom: true,
    });
    if (!r) return;
    const attrName = r.selectedAttr ? r.selectedAttr.charAt(0).toUpperCase() + r.selectedAttr.slice(1) : '';
    const typed    = String(r.label ?? '').trim().replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const label    = typed
      ? (attrName ? `${typed} (${attrName})` : typed)
      : (attrName || 'Success Test');
    await actor.rollPool(r.pool, r.tn, label
      + game.sr3e.SR3EActor.toxinRollNote(r.toxinDice), r);
  }

  static async _onRollContested(ev, _target) {
    await game.sr3e.SR3EActor.openContestedDialog(this.actor, ev.shiftKey);
  }

  static async _onRollResistDamage(ev, _target) {
    await this.actor.resistDamagePrompt(ev.shiftKey);
  }

  static async _onToggleTemplate(_ev, _target) {
    const actor   = this.actor;
    const current = !!actor.getFlag('The2ndChumming3e', 'isTemplate');
    await actor.setFlag('The2ndChumming3e', 'isTemplate', !current);
  }

  static async _onMarkAsLive(_ev, _target) {
    await this.actor.setFlag('The2ndChumming3e', 'isTemplate', false);
  }

  /**
   * Copy this template into a live actor · TODO 71
   *
   * ⚠ **Relays through the GM.** `Actor.create` needs `ACTOR_CREATE`, which the base Player
   * role does not have. Same defect as "+ Add Vehicle" above, and it was found by
   * `tests/gm-writes.test.mjs` rather than from play — a template is usually GM-owned, so a
   * player rarely reaches this button and nobody had reported it.
   */
  static async _onDeployTemplate(_ev, _target) {
    let result;
    try {
      result = await game.sr3e.SR3EQuery.asGM('sr3e.actor.create', {
        fromActorId: actorRef(this.actor),
        name:        `${this.actor.name} (copy)`,
      });
    } catch (err) {
      console.error('SR3E | template deploy failed:', err);
      ui.notifications.error('Could not deploy the template — is a GM connected?');
      return;
    }
    const created = result?.uuid ? await fromUuid(result.uuid) : null;
    if (created?.isOwner) created.sheet.render(true);
  }

  /* ------------------------------------------------------------------ */
  /*  Shared roll-options dialog                                          */
  /* ------------------------------------------------------------------ */

  /**
   * `custom: true` — the Success Test (TODO 73): a "What for?" label, and a plain **Dice pool**
   * choice at the top of the dropdown, selected, so the pool is whatever the player types
   * rather than an attribute. Picking an attribute still fills the pool from it, as ever.
   * The result then carries `label`, and `selectedAttr` is `''` for a plain pool.
   */
  static async _promptRollOptions(actor, { defaultPool = null, poolNote = '', physicalDice = false, rollAttr = null, custom = false, astralPerception = false } = {}) {
    const woundPenalty = -(actor?.system.woundMod ?? 0);
    // Sustained spells, +2 each on all tests (p.178) — pre-applied beside the wound, and `rollPool` skips both.
    const sustainTN    = game.sr3e.SR3EActor.standingTN(actor);
    const moveTN       = Movement.declared(actor?.system);   // SR3 p.108 (TODO 390)
    const woundNote    = (woundPenalty > 0
      ? `<div class="roll-opts-wound-note">⚡ Wound TN +${woundPenalty} (pre-applied)</div>`
      : '') + (sustainTN > 0
      ? `<div class="roll-opts-wound-note">🔒 ${game.sr3e.SR3EActor.standingNote(actor)} (pre-applied)</div>`
      : '') + (moveTN.mod
      ? `<div class="roll-opts-wound-note">🏃 ${moveTN.note} (pre-applied)</div>`
      : '');
    const attrs = actor?.system.attributes ?? {};

    const attrList = [
      { key: 'body',         label: 'Body',         val: attrs.body?.value         ?? attrs.body?.base         ?? 3 },
      { key: 'quickness',    label: 'Quickness',    val: attrs.quickness?.value    ?? attrs.quickness?.base    ?? 3 },
      { key: 'strength',     label: 'Strength',     val: attrs.strength?.value     ?? attrs.strength?.base     ?? 3 },
      { key: 'charisma',     label: 'Charisma',     val: attrs.charisma?.value     ?? attrs.charisma?.base     ?? 3 },
      { key: 'intelligence', label: 'Intelligence', val: attrs.intelligence?.value ?? attrs.intelligence?.base ?? 3 },
      { key: 'willpower',    label: 'Willpower',    val: attrs.willpower?.value    ?? attrs.willpower?.base    ?? 3 },
      { key: 'reaction',     label: 'Reaction',     val: attrs.reaction?.value     ?? 3 },
      { key: 'essence',      label: 'Essence',      val: attrs.essence?.value      ?? 6 },
      { key: 'magic',        label: 'Magic',        val: attrs.magic?.value        ?? attrs.magic?.base        ?? 0 },
    ];

    const selectedKey = rollAttr?.toLowerCase() ?? (custom ? '' : attrList[0].key);
    const selectedAttr = attrList.find(a => a.key === selectedKey) ?? attrList[0];
    const initialPool = defaultPool ?? selectedAttr.val;

    /* Layered armour · SR3 p.285 (TODO 112) — +N TN to Quickness Tests, pre-applied like the
     * wound modifier and tracked as a delta on the TN box so a hand-typed TN survives a change
     * of attribute. Never on a custom Success Test: nothing says what it is testing. */
    const armorQTN  = custom ? 0 : (actor?.system.derived?.armorQuicknessTN ?? 0);
    // The RAS override while jacked in (Matrix p.19) rides the same TN delta. A plain dice pool is not known to be physical.
    const rasFor    = key => game.sr3e.SR3EOrthoAsist.ras(actor, OrthodoxAsist.kindOf(key));
    const qtnFor    = key => (key === 'quickness' ? armorQTN : 0) + rasFor(key).mod;
    const armorNote = armorQTN > 0
      ? `<div class="roll-opts-wound-note" id="sr-armor-note" style="display:${selectedKey === 'quickness' ? 'block' : 'none'}">🛡 Layered armour TN +${armorQTN} (Quickness, SR3 p.285, pre-applied)</div>`
      : '';
    const rasNote = key => (rasFor(key).mod ? `🧠 ${rasFor(key).note} (pre-applied)` : '');

    const optionsHtml = (custom
      ? `<option value="" data-val="${initialPool}"${selectedKey === '' ? ' selected' : ''}>Dice pool</option>` : '')
      + attrList.map(a =>
      `<option value="${a.key}" data-val="${a.val}"${a.key === selectedKey ? ' selected' : ''}>${a.label}</option>`
    ).join('');

    /* Resisting disease or toxin · TODO 98 — a dwarf's +2 (SR3 p.56), Nephritic Screen, Body
     * Control. Offered UNTICKED, and only while Body is the attribute: nothing here can tell a
     * Body Test against a toxin from any other, so the roller decides — the same reason
     * Enhanced Articulation is a checkbox on the skill dialog. Rendered only when the actor has
     * such a bonus; a permanently disabled box on every roll would be noise. */
    const toxin = game.sr3e.SR3EActor.toxinResistanceOffer(actor?.system.derived?.situationalBonuses ?? []);
    const toxinRow = toxin.dice ? `
            <label class="roll-opts-karma" id="sr-toxin-row">
              <input type="checkbox" id="sr-toxin" ${selectedKey === 'body' ? '' : 'disabled'}/>
              <span id="sr-toxin-lbl">${toxin.label}${selectedKey === 'body' ? '' : ' — Body Tests only'}</span>
            </label>
            <span></span>` : '';

    /* Resisting pain · TODO 226 — Pain Resistance's level off the TN of a Body or Willpower Test
     * against torture, a painful disease, interrogation (SR3 p.170). Offered UNTICKED, for the
     * same reason as the toxin box: nothing here knows what the test is against. */
    const painLvl  = PainResistance.level(actor?.system.derived?.painResistance);
    const painOk   = key => PainResistance.applies(key);
    const painRow  = painLvl > 0 ? `
            <label class="roll-opts-karma" id="sr-pain-row">
              <input type="checkbox" id="sr-pain" ${painOk(selectedKey) ? '' : 'disabled'}/>
              <span id="sr-pain-lbl">${PainResistance.label(painLvl)}${painOk(selectedKey) ? '' : ' — Body or Willpower Tests only'}</span>
            </label>
            <span></span>` : '';

    return new Promise(resolve => {
      const dialog = new foundry.applications.api.DialogV2({
        window: { title: custom ? 'Success Test' : 'Roll Options' },
        content: `
          <div class="sr3e-roll-opts">
            ${custom ? `<input type="text" id="sr-label" placeholder="What is this test for? (optional)"
                               style="grid-column:1/-1" maxlength="80"/>` : ''}
            <select id="sr-attr" class="roll-opts-attr">
              ${optionsHtml}
            </select>
            <span class="roll-opts-colon">:</span>
            <input type="number" id="sr-pool" class="roll-opts-pool" value="${initialPool}" min="0" max="30"/>
            <span class="roll-opts-dice-label">dice</span>
            ${poolNote ? `<p class="roll-opts-note">${poolNote}</p>` : ''}
            <label class="roll-opts-label" for="sr-tn">Target Number</label>
            <span></span>
            <input type="number" id="sr-tn" class="roll-opts-tn" value="${4 + woundPenalty + sustainTN + moveTN.mod + qtnFor(selectedKey)}" min="2" max="30" data-qtn="${qtnFor(selectedKey)}"/>
            ${woundNote}
            ${armorNote}
            <div class="roll-opts-wound-note" id="sr-ras-note" style="display:${rasFor(selectedKey).mod ? 'block' : 'none'}">${rasNote(selectedKey)}</div>
            <span></span>
            ${toxinRow}
            ${painRow}
            ${game.sr3e.SR3EActor.karmaRollRow(actor)}
            ${game.sr3e.SR3EActor.initiateRollRow(actor, { force: astralPerception })}
            ${game.sr3e.SR3EActor.physicalMode(physicalDice) ? `<p class="roll-opts-physical">📋 Physical dice mode</p>` : ''}
          </div>
        `,
        buttons: [
          {
            label:  'Roll',
            action: 'roll',
            default: true,
            callback: (_e, _b, dialog) => {
              const html       = dialog.element;
              const tn         = parseInt(html.querySelector('#sr-tn')?.value) || 4;
              const poolEl     = html.querySelector('#sr-pool');
              const attrEl     = html.querySelector('#sr-attr');
              const toxinOn    = !!html.querySelector('#sr-toxin')?.checked && attrEl?.value === 'body';
              const painOn     = !!html.querySelector('#sr-pain')?.checked && PainResistance.applies(attrEl?.value);
              resolve({
                tn:           Math.max(2, tn),
                painResistanceTN: painOn ? painLvl : 0,
                // 🍀 { karmaHold, karmaDice, hooperNelson } — charged by rollPool (SR3 p.246).
                ...game.sr3e.SR3EActor.readKarmaRollRow(html),
                // ✦ Initiate Astral Pool dice (MitS p.58) — charged by rollPool.
                ...game.sr3e.SR3EActor.readInitiateRollRow(html),
                // 0 is kept (TODO 102) — rollPool refuses it with "dice pool is 0" rather than
                // this dialog quietly rolling one die the character does not have.
                pool:         poolEl ? Math.max(0, parseInt(poolEl.value) || 0) : null,
                selectedAttr: attrEl?.value ?? selectedKey,
                label:        html.querySelector('#sr-label')?.value ?? '',
                // Already inside `pool`; carried so the card can say where the dice came from.
                toxinDice:    toxinOn ? toxin.dice : 0,
                physicalDice,
                skipWoundMod: true,
                skipSustainMod: true,
              });
            }
          },
          {
            label:  'Cancel',
            action: 'cancel',
            callback: () => resolve(null)
          }
        ]
      });

      /* Wired per render, not through inline handlers (see CLAUDE.md, Interactive dialogs).
       * Changing the attribute resets the pool to that attribute, as it always did, plus the
       * toxin dice if they are still ticked and still apply; ticking adjusts the pool by the
       * bonus, so a hand-typed pool is kept rather than overwritten. */
      dialog.addEventListener('render', () => {
        const html   = dialog.element;
        const attrEl = html.querySelector('#sr-attr');
        const poolEl = html.querySelector('#sr-pool');
        const tBox   = html.querySelector('#sr-toxin');
        const tLbl   = html.querySelector('#sr-toxin-lbl');
        const pBox   = html.querySelector('#sr-pain');
        const pLbl   = html.querySelector('#sr-pain-lbl');
        // The TN change the pain box has made, so unticking (or leaving Body/Willpower) takes back
        // exactly that and a hand-typed TN is kept.
        let painDelta = 0;
        const setPain = on => {
          const tnEl = html.querySelector('#sr-tn');
          if (!tnEl) return;
          const cur = parseInt(tnEl.value) || 0;
          if (on && !painDelta) { const r = PainResistance.reduce(cur, painLvl); painDelta = r.delta; tnEl.value = r.tn; }
          else if (!on && painDelta) { tnEl.value = cur - painDelta; painDelta = 0; }
        };
        if (!attrEl || !poolEl || attrEl.dataset.wired) return;
        attrEl.dataset.wired = '1';

        attrEl.addEventListener('change', () => {
          const isBody = attrEl.value === 'body';
          if (tBox) {
            tBox.disabled = !isBody;
            if (!isBody) tBox.checked = false;
            tLbl.textContent = toxin.label + (isBody ? '' : ' — Body Tests only');
          }
          // ⚠ `|| 1` here turned a Charisma or Magic of 0 into one die (TODO 102).
          const base = Math.max(0, parseInt(attrEl.options[attrEl.selectedIndex].dataset.val) || 0);
          poolEl.value = base + (tBox?.checked ? toxin.dice : 0);
          // Layered armour: move the TN by the difference only, keeping any hand-typed TN.
          const tnEl = html.querySelector('#sr-tn');
          const prev = parseInt(tnEl?.dataset.qtn) || 0, next = qtnFor(attrEl.value);
          if (tnEl && prev !== next) { tnEl.value = (parseInt(tnEl.value) || 0) - prev + next; tnEl.dataset.qtn = next; }
          const aNote = html.querySelector('#sr-armor-note');
          if (aNote) aNote.style.display = attrEl.value === 'quickness' && armorQTN > 0 ? 'block' : 'none';
          const rNote = html.querySelector('#sr-ras-note');
          if (rNote) { rNote.textContent = rasNote(attrEl.value); rNote.style.display = rasFor(attrEl.value).mod ? 'block' : 'none'; }
          if (pBox) {
            const ok = painOk(attrEl.value);
            pBox.disabled = !ok;
            if (!ok) { setPain(false); pBox.checked = false; }
            pLbl.textContent = PainResistance.label(painLvl) + (ok ? '' : ' — Body or Willpower Tests only');
          }
        });
        pBox?.addEventListener('change', () => setPain(pBox.checked));
        tBox?.addEventListener('change', () => {
          const cur = parseInt(poolEl.value) || 0;
          poolEl.value = Math.max(0, cur + (tBox.checked ? toxin.dice : -toxin.dice));
        });
      });
      dialog.render(true);
    });
  }

  /* ------------------------------------------------------------------ */

  static async _promptSkillRollOptions(actor, defaultItem, { physicalDice = false } = {}) {
    const woundPenalty = -(actor?.system.woundMod ?? 0);
    // Perceiving astrally: +2 on mundane skills, none on magic ones (SR3 p.172, TODO 373).
    const percFor = sk => AstralPerception.skillTN(actor?.system, sk?.system?.skillName || sk?.name);
    // Walking +1, running +4 on any test while moving (SR3 p.108, TODO 390): from the declared movement, pre-applied, editable.
    const moveTN = Movement.declared(actor?.system);
    const sustainTN    = game.sr3e.SR3EActor.standingTN(actor);   // p.178, pre-applied like the wound
    // No isAdept check: skillBonusDice is only populated for actors who earned the dice,
    // so re-gating here could only drop a bonus derivation already granted. It also now
    // carries cyberware/bioware skill bonuses, which have nothing to do with being an adept.
    const skillBonusDice = actor?.system.derived?.skillBonusDice ?? {};
    // Category-wide bonuses (Enhanced Articulation, M&M p.66) are OPT-IN per roll rather than
    // auto-applied, because the rule turns on "physical use of Vehicle Skills" — a judgement
    // about what the character is doing. So they are offered here as a checkbox instead of
    // being folded into the pool. See SR3EActor.skillCategoryBonus.
    const catBonuses = actor?.system.derived?.skillCategoryBonuses ?? [];
    const catFor     = sk => game.sr3e.SR3EActor.skillCategoryBonus(catBonuses, sk?.system?.category);
    // ⚠ Vehicle skills start UNTICKED: the book excludes rigging ("driving a car via datajack
    // ... does not qualify"), and that is the one case the player has to opt into rather than
    // out of. Everything else starts ticked, since the bonus ordinarily applies.
    const catDefaultOn = sk => (sk?.system?.category ?? '').trim().toLowerCase() !== 'vehicle skills';

    const skills = actor.items
      .filter(i => i.type === 'skill')
      .sort((a, b) => a.name.localeCompare(b.name));

    if (!skills.length) return null;

    // Layered armour · SR3 p.285 (TODO 112): +N TN to every Quickness-linked skill, pre-applied
    // and tracked as a delta on the TN box (see recompute) so a hand-typed TN is kept.
    const armorQTN = actor?.system.derived?.armorQuicknessTN ?? 0;
    const qtnFor   = sk => (armorQTN > 0 && (sk?.system?.linkedAttribute ?? '') === 'quickness' ? armorQTN : 0);
    // The RAS override while jacked in (Matrix p.19), a second delta on the TN box.
    const rasFor   = sk => game.sr3e.SR3EOrthoAsist.ras(actor, OrthodoxAsist.kindOf(sk?.system?.linkedAttribute)).mod;

    const defaultId = defaultItem?.id ?? skills[0].id;

    const optionsHtml = skills.map(sk => {
      const s          = sk.system;
      const forceBonus = skillBonusDice[sk.name] ?? 0;
      const cat        = catFor(sk);
      const pool       = s.rating
        ? Math.max(1, (s.rating ?? 0) + forceBonus)
        : Math.max(1, (s.attributeValue ?? 3));   // defaulting: full attribute (+4 TN at roll)
      const catLbl = cat.dice
        ? `${cat.labels.join(' + ')} (+${cat.dice} die${cat.dice === 1 ? '' : 's'})`
        : '';
      return `<option value="${sk.id}" data-pool="${pool}" data-specs="${foundry.utils.escapeHTML(JSON.stringify(SkillRules.specs(s)))}" data-default="${s.rating ? '0' : '1'}" data-cat="${cat.dice}" data-cat-lbl="${catLbl}" data-cat-on="${cat.dice && catDefaultOn(sk) ? '1' : '0'}" data-qtn="${qtnFor(sk)}" data-perc="${percFor(sk)}" data-ras="${rasFor(sk)}"${sk.id === defaultId ? ' selected' : ''}>${sk.name}</option>`;
    }).join('');

    const defSkill   = skills.find(sk => sk.id === defaultId) ?? skills[0];
    const defS       = defSkill.system;
    const defForce   = skillBonusDice[defSkill.name] ?? 0;
    const defPool    = defS.rating
      ? Math.max(1, (defS.rating ?? 0) + defForce)
      : Math.max(1, (defS.attributeValue ?? 3));   // defaulting: full attribute (+4 TN at roll)
    const defSpecs   = SkillRules.specs(defS);
    const defCat     = catFor(defSkill);
    const defCatOn   = defCat.dice > 0 && catDefaultOn(defSkill);
    const defCatLbl  = defCat.dice
      ? `${defCat.labels.join(' + ')} (+${defCat.dice} die${defCat.dice === 1 ? '' : 's'})`
      : 'No category bonus';
    // Only render the row at all when this actor has SOME category bonus; a permanently
    // disabled checkbox on every sheet would be noise.
    const anyCat = catBonuses.some(b => (Number(b?.dice) || 0) > 0);

    // One recompute for all three controls. It used to be duplicated between the skill
    // dropdown and the specialisation tick, which is exactly how the category bonus would
    // have ended up in one and not the other.
    // ⚠ A listener, never an inline `onchange=`: Foundry strips those from a dialog's content, so no control here did anything (found 2026-12-28).
    const recompute = root => {
      const $ = id => root.querySelector(`#${id}`);
      const sel  = $('sr-skill');
      const opt  = sel.options[sel.selectedIndex];
      const pool = parseInt(opt.dataset.pool);
      const specs = JSON.parse(opt.dataset.specs);

      const ssel = $('sr-spec');
      if (ssel.dataset.skill !== opt.value) {
        ssel.replaceChildren(new Option(specs.length ? 'No specialisation used' : 'No specialisation', '0'));
        specs.forEach(sp => ssel.add(new Option(sp.name + ' (+' + sp.level + ' dice)', sp.level)));
        ssel.disabled = !specs.length;
        ssel.dataset.skill = opt.value;
      }

      let catDice = 0;
      const ccb = $('sr-cat');
      if (ccb) {
        const avail = parseInt(opt.dataset.cat) || 0;
        const clbl  = $('sr-cat-lbl');
        ccb.disabled = !avail;
        if (!avail) { ccb.checked = false; clbl.textContent = 'No category bonus for this skill'; }
        else {
          clbl.textContent = opt.dataset.catLbl;
          if (ccb.dataset.skill !== opt.value) ccb.checked = opt.dataset.catOn === '1';
        }
        ccb.dataset.skill = opt.value;
        if (ccb.checked) catDice = avail;
      }

      $('sr-pool').value = pool + (parseInt(ssel.value) || 0) + catDice;
      const note = $('sr-default-note');
      if (note) note.style.display = opt.dataset.default === '1' ? 'block' : 'none';

      const tn = $('sr-tn');
      const prevQ = parseInt(tn.dataset.qtn) || 0, nextQ = parseInt(opt.dataset.qtn) || 0;
      if (prevQ !== nextQ) { tn.value = (parseInt(tn.value) || 0) - prevQ + nextQ; tn.dataset.qtn = nextQ; }
      const an = $('sr-armor-note');
      if (an) an.style.display = nextQ ? 'block' : 'none';
      const prevP = parseInt(tn.dataset.perc) || 0, nextP = parseInt(opt.dataset.perc) || 0;
      if (prevP !== nextP) { tn.value = (parseInt(tn.value) || 0) - prevP + nextP; tn.dataset.perc = nextP; }
      const pn = $('sr-perc-note');
      if (pn) pn.style.display = nextP ? 'block' : 'none';
      const prevR = parseInt(tn.dataset.ras) || 0, nextR = parseInt(opt.dataset.ras) || 0;
      if (prevR !== nextR) { tn.value = (parseInt(tn.value) || 0) - prevR + nextR; tn.dataset.ras = nextR; }
      const rn = $('sr-ras-note');
      if (rn) { rn.style.display = nextR ? 'block' : 'none'; rn.textContent = '🧠 Jacked in +' + nextR + ' (Matrix p.19, pre-applied)'; }
    };
    const wireSkillRoll = root => { for (const id of ['sr-skill', 'sr-spec', 'sr-cat']) root.querySelector(`#${id}`)?.addEventListener('change', () => recompute(root)); };

    return new Promise(resolve => {
      const dialog = new foundry.applications.api.DialogV2({
        window: { title: 'Roll Skill' },
        content: `
          <div class="sr3e-skill-opts">
            <select id="sr-skill" class="skill-opts-select">
              ${optionsHtml}
            </select>
            <div class="skill-opts-spec-row">
              <select id="sr-spec" class="skill-opts-select" data-skill="${defaultId}" title="A specialisation that covers this roll (SR3 p.82)" ${defSpecs.length ? '' : 'disabled'}>
                <option value="0">${defSpecs.length ? 'No specialisation used' : 'No specialisation'}</option>
                ${defSpecs.map(sp => `<option value="${sp.level}">${foundry.utils.escapeHTML(sp.name)} (+${sp.level} dice)</option>`).join('')}
              </select>
            </div>
            ${anyCat ? `
            <div class="skill-opts-spec-row">
              <input type="checkbox" id="sr-cat" data-skill="${defaultId}"
                     ${defCat.dice ? '' : 'disabled'} ${defCatOn ? 'checked' : ''}/>
              <label id="sr-cat-lbl" for="sr-cat" class="${defCat.dice ? '' : 'skill-opts-muted'}">
                ${defCatLbl}
              </label>
            </div>` : ''}
            <div class="skill-opts-pool-row">
              <span class="skill-opts-pool-label">Dice pool</span>
              <input type="number" id="sr-pool" class="skill-opts-pool" value="${defPool + (defCatOn ? defCat.dice : 0)}" min="1" max="30"/>
            </div>
            <div class="skill-opts-tn-row">
              <label class="skill-opts-tn-label" for="sr-tn">Target Number</label>
              <input type="number" id="sr-tn" class="skill-opts-tn" value="${4 + woundPenalty + sustainTN + qtnFor(defSkill) + rasFor(defSkill) + percFor(defSkill) + moveTN.mod}" min="2" max="30" data-qtn="${qtnFor(defSkill)}" data-perc="${percFor(defSkill)}" data-ras="${rasFor(defSkill)}"/>
            </div>
            ${woundPenalty > 0 ? `<div style="font-size:11px;color:var(--sr-amber);margin:4px 0 8px">⚡ Wound TN +${woundPenalty} (pre-applied)</div>` : ''}
            ${sustainTN > 0 ? `<div style="font-size:11px;color:var(--sr-amber);margin:4px 0 8px">🔒 ${game.sr3e.SR3EActor.standingNote(actor)} (pre-applied)</div>` : ''}
            ${AstralPerception.isPerceiving(actor?.system) ? `<div id="sr-perc-note" style="font-size:11px;color:var(--sr-amber);margin:4px 0 8px;display:${percFor(defSkill) ? 'block' : 'none'}">👁 ${AstralPerception.note(actor.system)} (pre-applied)</div>` : ''}
            <div id="sr-ras-note" style="font-size:11px;color:var(--sr-amber);margin:4px 0 8px;display:${rasFor(defSkill) ? 'block' : 'none'}">🧠 Jacked in +${rasFor(defSkill)} (Matrix p.19, pre-applied)</div>
            ${moveTN.mod ? `<div class="sr-move-note" style="font-size:11px;color:var(--sr-amber);margin:4px 0 8px">🏃 ${moveTN.note} (pre-applied)</div>` : ''}
            ${armorQTN > 0 ? `<div id="sr-armor-note" style="font-size:11px;color:var(--sr-amber);margin:4px 0 8px;display:${qtnFor(defSkill) ? 'block' : 'none'}">🛡 Layered armour TN +${armorQTN} (Quickness-linked skill, SR3 p.285, pre-applied)</div>` : ''}
            <div id="sr-default-note" style="font-size:11px;color:var(--sr-amber);margin:4px 0 8px;display:${defS.rating ? 'none' : 'block'}">↩ No skill — you'll <strong>choose how to default</strong> (specialization / skill / attribute) when you roll.</div>
            ${game.sr3e.SR3EActor.karmaRollRow(actor)}
            ${game.sr3e.SR3EActor.initiateRollRow(actor)}
            ${game.sr3e.SR3EActor.physicalMode(physicalDice) ? `<p class="skill-opts-physical">📋 Physical dice mode</p>` : ''}
          </div>
        `,
        buttons: [
          {
            label:  'Roll',
            action: 'roll',
            default: true,
            callback: (_e, _b, dialog) => {
              const html           = dialog.element;
              const tn             = parseInt(html.querySelector('#sr-tn')?.value) || 4;
              const poolEl         = html.querySelector('#sr-pool');
              const selectedSkillId = html.querySelector('#sr-skill')?.value ?? defaultId;
              resolve({
                tn:            Math.max(2, tn),
                // 🍀 { karmaHold, karmaDice, hooperNelson } — charged by rollPool (SR3 p.246).
                ...game.sr3e.SR3EActor.readKarmaRollRow(html),
                // ✦ Initiate Astral Pool dice (MitS p.58) — NOT for Magical Skill Tests; dropped with a note, never refused.
                ...(() => {
                  const r = game.sr3e.SR3EActor.readInitiateRollRow(html);
                  const cat = actor.items.get(selectedSkillId)?.system?.category;
                  if (r.initiatePoolDice > 0 && !InitiateAstral.allowedOnSkill(cat)) {
                    ui.notifications.warn(`${actor.name}: Astral Pool dice can't be used on Magical Skill Tests (Magic in the Shadows p.58) — left unspent.`);
                    return { initiatePoolDice: 0 };
                  }
                  return r;
                })(),
                pool:          poolEl ? Math.max(1, parseInt(poolEl.value) || 1) : defPool,
                selectedSkillId,
                // The specialisation picked, for the card's label; its dice are already in the pool.
                spec:          SkillRules.specs(actor.items.get(selectedSkillId)?.system)[(html.querySelector('#sr-spec')?.selectedIndex ?? 0) - 1] ?? null,
                physicalDice,
                skipWoundMod:  true,
                skipSustainMod: true,
              });
            }
          },
          {
            label:  'Cancel',
            action: 'cancel',
            callback: () => resolve(null)
          }
        ]
      });
      dialog.addEventListener('render', () => wireSkillRoll(dialog.element));
      dialog.render(true);
    });
  }

  /* ------------------------------------------------------------------ */
  /*  Karma                                                               */
  /* ------------------------------------------------------------------ */

  /**
   * ⚠ This used to test `!category.includes('knowledge')`, which is not the same question and
   * disagreed with `skillTypeForCategory` on real data. 'Martial Arts' contains neither
   * "knowledge" nor "language", so karma charged Aikido as an ACTIVE skill while the sheet
   * filed it under knowledge — the same skill, classified two ways by two functions.
   *
   * One classifier now. `skillTypeForCategory` is the authority.
   */
  static _isActiveSkill(category) {
    return skillTypeForCategory(category) === 'active';
  }

  /* The costing rules live on SR3EActor, pure and unit-tested — see its "Karma & advancement"
   * block. These stay as the sheet's names so call sites read locally, but they must not
   * re-derive anything: both used to round UP, which overcharged roughly half of all
   * purchases (TODO 80). */
  static _skillCost(newRating, attrRating, isActive) {
    return game.sr3e.SR3EActor.karmaSkillCost(newRating, attrRating, isActive);
  }

  static _specCost(newRating, attrRating) {
    return game.sr3e.SR3EActor.karmaSpecCost(newRating, attrRating);
  }

  /**
   * ± Funds · TODO 192 — add nuyen, take it away, or give it to another character, with an optional reason
   * for the 📒 Ledger. The arithmetic and ledger wording are `Funds` (pure, tested); a gift is one GM-routed
   * verb (`sr3e.money.give`) that writes BOTH characters, because a player cannot write another's actor.
   * Add / Take away warn, never refuse (a Take away stops at ¥0). A GIFT is blocked (ruled 2026-10-17): the
   * Confirm button is disabled with the reason when it is more than you have, negative, zero or fractional, and
   * only player characters appear as recipients (and only a player character can give).
   */
  static async _onAdjustFunds() {
    const actor = this.actor;
    const esc = v => String(v ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const yen = v => `¥${Number(v || 0).toLocaleString('en-US')}`;
    const isPC = a => game.sr3e.SR3EQuery.isPlayerCharacter(a);
    const payerIsPC = isPC(actor);
    const others = payerIsPC
      ? Funds.recipients(game.actors.filter(a => a.type === 'character' && game.sr3e.isLiveActor(a)), actor.id, () => true, isPC)
      : [];
    let chosen = null;

    const wireDialog = (_app, html) => {
      const mode = html.querySelector('#fund-mode'), amt = html.querySelector('#fund-amount');
      const warn = html.querySelector('#fund-warn'), who = [html.querySelector('#fund-who-row'), html.querySelector('#fund-who')];
      const refresh = () => {
        const give = mode.value === 'give';
        who.forEach(el => { el.style.display = give ? '' : 'none'; });
        const n = Funds.parseAmount(amt.value);
        const have = actor.system.nuyen ?? 0;
        const ok = html.querySelector('button[data-action="ok"]');
        let msg = '', blocked = false;
        if (give) {
          // A gift is blocked, not trimmed: the reason shows and Confirm is disabled (ruled 2026-10-17).
          const v = Funds.validateGift(amt.value, have);
          blocked = !v.ok;
          msg = amt.value.trim() === '' ? '' : v.ok
            ? `${yen(have)} → ${yen(have - v.amount)}`
            : `<span style="color:var(--sr-red)">⛔ ${esc(v.reason)}</span>`;
        } else if (n === null || n === 0) msg = '';
        else if (mode.value === 'add') msg = `${yen(have)} → ${yen(Funds.change(have, n, 'add').to)}`;
        else {
          const r = Funds.change(have, n, 'subtract');
          msg = `${yen(have)} → ${yen(r.to)}${r.short ? ` <span style="color:var(--sr-red)">⚠ only ${yen(have)} available — it stops at ¥0</span>` : ''}`;
        }
        if (ok) ok.disabled = give && (blocked || !who[1].value);
        warn.innerHTML = msg;
      };
      mode.addEventListener('change', refresh);
      amt.addEventListener('input', refresh);
      amt.addEventListener('keydown', ev => { if (ev.key === 'Enter') ev.preventDefault(); });
      refresh();
      requestAnimationFrame(() => amt.focus());
    };

    await foundry.applications.api.DialogV2.wait({
      render: (_event, dialog) => wireDialog(dialog, dialog.element),
      window: { title: `Funds — ${actor.name}` },
      content: `
        <div style="padding:6px;display:grid;grid-template-columns:90px 1fr;gap:6px 8px;align-items:center">
          <label for="fund-mode">Action</label>
          <select id="fund-mode">
            <option value="add">Add nuyen</option>
            <option value="subtract">Take away nuyen</option>
            <option value="give"${others.length ? '' : ' disabled'}>Give to another player character${others.length ? '' : payerIsPC ? ' (no other player character)' : ' (only player characters can give)'}</option>
          </select>
          <label for="fund-amount">Amount (¥)</label>
          <input id="fund-amount" type="text" inputmode="numeric" placeholder="e.g. 1500" autocomplete="off"/>
          <label for="fund-who" id="fund-who-row" style="display:none">Give to</label>
          <select id="fund-who" style="display:none">${others.map(o => `<option value="${o.id}">${esc(o.name)}</option>`).join('')}</select>
          <label for="fund-why">Reason</label>
          <input id="fund-why" type="text" maxlength="120" placeholder="optional — goes in the 📒 Ledger" autocomplete="off"/>
          <span></span><span id="fund-warn" style="font-size:11px;color:var(--sr-muted)"></span>
        </div>`,
      buttons: [
        { label: 'Confirm', action: 'ok', default: true,
          callback: (_e, _b, dlg) => {
            const q = id => dlg.element.querySelector(id);
            chosen = { mode: q('#fund-mode').value, amount: Funds.parseAmount(q('#fund-amount').value), raw: q('#fund-amount').value,
              who: q('#fund-who')?.value ?? '', text: q('#fund-why').value.trim() };
          } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!chosen) return;
    if (chosen.mode !== 'give' && !chosen.amount) return ui.notifications.warn('Type an amount of nuyen first.');

    const have = actor.system.nuyen ?? 0;     // read AFTER the dialog: a gift may have landed while it was open
    if (chosen.mode === 'give') {
      const target = actorFrom(chosen.who);
      if (!target) return ui.notifications.warn('Pick who to give it to.');
      const parties = Funds.giftParties(actor, target, isPC);
      if (!parties.ok) return ui.notifications.warn(parties.reason);
      // Re-checked against the LIVE balance: it may have changed while the dialog was open. Blocked, not trimmed.
      const r = Funds.give(have, target.system?.nuyen, chosen.raw);
      if (!r.ok) return ui.notifications.warn(r.reason);
      try {
        await game.sr3e.SR3EQuery.asGM('sr3e.money.give', { payerUuid: actor.uuid, recipientUuid: target.uuid,
          amount: r.amount, text: chosen.text });
        ui.notifications.info(`${actor.name} gave ${yen(r.moved)} to ${target.name}.`);
      } catch (err) {
        console.error('SR3E | money.give failed', err);
        ui.notifications.error(`Could not give the money: ${String(err?.message ?? err).replace(/\.$/, '')}. Nothing was changed unless the ledger says so.`);
      }
      return;
    }
    const r = Funds.change(have, chosen.amount, chosen.mode);
    if (r.short) ui.notifications.warn(`${actor.name} only has ${yen(have)} — nuyen stops at ¥0.`);
    if (!r.delta) return;
    await actor.update({ 'system.nuyen': r.to }, { ledgerReason: Funds.reason({ side: 'adjust', text: chosen.text }) });
  }

  static async _onAwardKarma() {
    const actor = this.actor;
    // An NPC has no karma fields (TODO 83): the update would be dropped and the notice would lie.
    if (!game.sr3e.SR3EActor.hasGoodKarma(actor)) { ui.notifications.warn(`${actor.name} has no Good or Total Karma to award (NPCs carry none).`); return; }
    let amount = null, giveUp = false;
    const sac = MagicGroups.sacrificeGroup(groupList(), actorRef(actor));
    await foundry.applications.api.DialogV2.wait({
      window: { title: `Award Karma — ${actor.name}` },
      render: (_event, dlg) => {
        const root = dlg.element, amount = root.querySelector('#karma-amount'), warn = root.querySelector('#karma-award-warn');
        const suggest = () => {
          const total = KarmaAward.total({ team: SR3EKarmaAward.readTeam(root), ...SR3EKarmaAward.readPicks(root.querySelector('.ka-ind-box')) });
          if (total > 0) amount.value = total;
          warn.innerHTML = SR3EKarmaAward.warnHtml(parseInt(amount.value) || 0);
        };
        SR3EKarmaAward.wire(root, suggest);
        amount.addEventListener('input', () => { warn.innerHTML = SR3EKarmaAward.warnHtml(parseInt(amount.value) || 0); });
      },
      content: `
        <div style="padding:8px">
          <label>Karma to award:
            <input type="number" id="karma-amount" value="3" min="1" style="width:60px;margin-left:8px"/>
          </label>
          <div style="font-size:11px;color:var(--sr-muted);margin:2px 0">The table below suggests a total (SR3 p.244); the number above is yours to overwrite.</div>
          ${SR3EKarmaAward.teamHtml()}
          <fieldset class="karma-award-table" style="margin:6px 0;padding:4px 8px"><legend style="font-size:11px">Individual awards (SR3 p.244)</legend>${SR3EKarmaAward.individualHtml()}</fieldset>
          <div id="karma-award-warn"></div>${sac ? `
          <label style="display:block;margin-top:8px;font-size:12px" title="Untick to let them keep the point — that breaks the stricture (MitS p.63).">
            <input type="checkbox" id="karma-sacrifice" checked/> Sacrifice −1 (${foundry.utils.escapeHTML(sac.name)})
          </label>` : ''}
        </div>`,
      buttons: [
        {
          label: 'Award', action: 'award', default: true,
          callback: (_e, _b, dlg) => {
            amount = parseInt(dlg.element.querySelector('#karma-amount')?.value) || 0;
            giveUp = !!dlg.element.querySelector('#karma-sacrifice')?.checked;
          }
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!amount || amount <= 0) return;
    if (sac && !giveUp) await recordBreach(actor, sac.id, 'sacrifice', `kept the Karma from a ${amount}-point award`);
    if (sac && giveUp) amount = MagicGroups.sacrificed(amount);
    if (!amount) return;

    const karma      = actor.system.karma      ?? 0;
    const totalKarma = actor.system.totalKarma ?? 0;
    const karmaPool  = actor.system.karmaPool  ?? 0;

    /* ⚠ p.244: every twentieth point goes to the Karma Pool **instead of** Good Karma, not as
     * well as it. The book's Shetani has a Total Karma of 62 and Good Karma of 59. This used
     * to add the full award to Good Karma AND grant the Pool points, so a character gained an
     * extra spendable point per 20 earned.
     * ⚠ The metatype is load-bearing: humans cross that threshold every TENTH point (p.246). */
    const { newTotal, poolGained, goodKarma } =
      game.sr3e.SR3EActor.karmaAward(totalKarma, amount, actor.system.metatype);

    await actor.update({
      'system.karma':      karma + goodKarma,
      'system.totalKarma': newTotal,
      'system.karmaPool':  karmaPool + poolGained,
    }, { ledgerReason: 'Karma award',
      // What it added, for the GM's ↺ on the Total Karma line (TODO 267). Plain keys — Foundry expands dotted ones.
      ledgerRevert: { award: { karma: goodKarma, totalKarma: amount, karmaPool: poolGained } } });

    let msg = `${actor.name} awarded ${amount} karma (total: ${newTotal}).`;
    if (poolGained > 0) {
      msg += ` ${goodKarma} to Good Karma, +${poolGained} Karma Pool `
           + `point${poolGained > 1 ? 's' : ''}!`;
    }
    ui.notifications.info(msg);
  }

  /**
   * ✋ The Hand of God (SR3 p.248, TODO 267): burn every point of Good Karma and the whole Karma Pool to escape certain
   * death. The book's conditions (a player character, 1+ Karma Pool, once ever) are warned, never refused. Nothing
   * about the wound is changed — how fate intervenes is the GM's to narrate. The GM's ↺ on the Good Karma line undoes it.
   */
  static async _onHandOfGod() {
    const actor = this.actor;
    const HoG   = game.sr3e.HandOfGod;
    const sys   = actor.system;
    const { goodKarma, karmaPool } = HoG.burned(sys);
    const warn  = HoG.warnings(sys, { isPlayerCharacter: game.sr3e.SR3EQuery.isPlayerCharacter(actor) });
    let ok = false;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `✋ Hand of God — ${actor.name}` },
      content: `<div style="display:flex;flex-direction:column;gap:6px;padding:6px;font-size:12px">
          <p style="margin:0">Burn <strong>everything</strong> at once to escape certain death (SR3 p.248):</p>
          <div>Good Karma ${goodKarma} → <strong>0</strong></div>
          <div>Karma Pool ${karmaPool} → <strong>0</strong> — gone, not spent; a refresh brings nothing back</div>
          <div style="color:var(--sr-muted)">Total Karma stays ${sys.totalKarma ?? 0}; new awards build the Pool again.</div>
          <div style="color:var(--sr-muted)">Once, ever. Nothing about the wound is changed — the GM says how fate steps in.</div>
          ${warn.map(w => `<div style="color:var(--sr-amber)">⚠ ${w}</div>`).join('')}
        </div>`,
      buttons: [
        { label: '✋ Burn it all', action: 'burn', callback: () => { ok = true; } },
        { label: 'Cancel', action: 'cancel', default: true },
      ],
    });
    if (!ok) return;
    await actor.update(HoG.update(), { ledgerReason: 'Hand of God (SR3 p.248)', ledgerRevert: HoG.revert(sys) });
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: `<div class="sr-roll-card">
          <div class="sr-roll-header" style="background:var(--sr-gold,#c8a040);color:#0a0a0a">✋ Hand of God</div>
          <div class="sr-roll-body" style="padding:8px;font-size:12px">
            <div><strong>${actor.name}</strong> burns all their Karma — ${goodKarma} Good Karma and a Karma Pool of ${karmaPool} —
              and the Big Wheel of Fate pulls them from the jaws of Death.</div>
            <div style="margin-top:4px;color:var(--sr-muted)">How is the gamemaster's to say; no damage was changed. Once, ever (SR3 p.248).</div>
          </div>
        </div>`,
    });
  }

  static async _onSpendKarmaCalculator() {
    const actor  = this.actor;
    if (!game.sr3e.SR3EActor.hasGoodKarma(actor)) { ui.notifications.warn(`${actor.name} has no Good Karma to spend (NPCs carry none).`); return; }
    const sys    = actor.system;
    const karma  = sys.karma ?? 0;
    const attrs  = sys.attributes ?? {};
    const skills = actor.items.filter(i => i.type === 'skill').sort((a, b) => a.name.localeCompare(b.name));

    const IMPROVABLE_ATTRS = [
      { key: 'body',         label: 'Body' },
      { key: 'quickness',    label: 'Quickness' },
      { key: 'strength',     label: 'Strength' },
      { key: 'charisma',     label: 'Charisma' },
      { key: 'intelligence', label: 'Intelligence' },
      { key: 'willpower',    label: 'Willpower' },
    ];

    const row = (value, label, change, cost, canAfford) => `
      <label style="display:grid;grid-template-columns:14px 1fr auto auto;gap:6px;align-items:center;padding:3px 4px;border-radius:var(--r);${canAfford ? '' : 'opacity:0.45;'}cursor:${canAfford ? 'pointer' : 'not-allowed'}">
        <input type="radio" name="karma-choice" value="${value}" data-cost="${cost}" ${canAfford ? '' : 'disabled'}/>
        <span style="font-size:12px;white-space:nowrap">${label}</span>
        <span style="font-size:11px;color:var(--sr-muted);white-space:nowrap">${change}</span>
        <span style="font-size:12px;color:${canAfford ? 'var(--sr-gold)' : 'var(--sr-dim)'};font-weight:600;white-space:nowrap">${cost}</span>
      </label>`;

    /* p.244: 2× the new rating below the Racial Modified Limit, 3× above it. Reported, never
     * refused — the sheet says which side of the line the buy is on and charges accordingly.
     * `SR3E.racialLimits` was added for Attribute Boost's Drain (TODO 63); this is its second
     * consumer. */
    const metatype = sys.metatype ?? 'human';
    const attrHtml = IMPROVABLE_ATTRS.map(a => {
      const cur   = attrs[a.key]?.base ?? 0;
      const next  = cur + 1;
      const limit = game.sr3e.SR3EActor.racialLimitOf(this.actor, a.key);
      const cost  = game.sr3e.SR3EActor.karmaAttributeCost(next, limit);
      const max   = game.sr3e.SR3EActor.attributeMaximumOf(this.actor, a.key);   // with Infirm (SRComp p.20)
      const note  = next > max   ? ` <span style="color:var(--sr-red)">past max ${max}</span>`
                  : next > limit ? ` <span style="color:var(--sr-amber)">above limit ${limit} — 3×</span>`
                  : '';
      return row(`attr:${a.key}`, a.label, `${cur} → ${next}${note}`, cost, cost <= karma);
    }).join('');

    const GK = game.sr3e.GoodKarma;   // the Good Karma rules beyond attributes and skills (data/karma-uses.mjs)
    const skillHtml = [];
    for (const sk of skills) {
      const s          = sk.system;
      const rating     = s.rating ?? 0;
      const linkedAttr = s.linkedAttribute ?? 'quickness';
      const attrRating = attrs[linkedAttr]?.base ?? 0;
      const isActive   = SR3EActorSheet._isActiveSkill(s.category);
      const specs      = s.specialisations ?? [];

      /* ⚠ A skill sitting at rating 0 is UNLEARNED, and p.245 prices that as a flat 1 karma
       * of any type — not `_skillCost(1, …)`, which would charge 2 for an active skill. The
       * loop used to `continue` here, which is the reported half of TODO 80. */
      if (rating === 0) {
        const cost = game.sr3e.SR3EActor.karmaNewSkillCost();
        skillHtml.push(row(`skill:${sk.id}:learn`, sk.name, 'learn at 1', cost, cost <= karma));
        continue;
      }

      // Raise base skill
      const skillCost = SR3EActorSheet._skillCost(rating + 1, attrRating, isActive);
      skillHtml.push(row(`skill:${sk.id}:rating`, sk.name, `${rating} → ${rating + 1}`, skillCost, skillCost <= karma));

      /* Add a new specialisation. ⚠ The cap is the LINKED ATTRIBUTE's rating (p.245), not the
       * skill's — this gated on `rating` until 2026-08-31 and diverged in both directions. */
      const specCap = game.sr3e.SR3EActor.karmaMaxSpecialisations(attrRating);
      /* p.84 / p.245: "A specialization rating may not be more than twice its base skill rating (with
       * the exception of base skills of 1 with specializations of 3)". Warned, never refused. */
      const overSpec = n => (GK.specOverCeiling(rating, n)
        ? ` <span style="color:var(--sr-amber)" title="SR3 p.84: no more than twice the base skill (3 on a base of 1) — raise ${sk.name} first">over ${GK.specCeiling(rating)}</span>` : '');
      if (specs.length < specCap) {
        const specRating = game.sr3e.SR3EActor.karmaSpecTargetRating(rating, 0);
        const cost = SR3EActorSheet._specCost(specRating, attrRating);
        skillHtml.push(row(`skill:${sk.id}:addspec`, `${sk.name} + specialisation`,
          `new (${specRating} dice, ${specs.length + 1}/${specCap})${overSpec(specRating)}`, cost, cost <= karma));
      }

      /* ⚠ Specialisations are NOT capped at level 2 — "to improve the specialization beyond
       * that, follow the rules above as normal" (p.245). `level` is the BONUS over the base
       * skill, so a level-2 spec rolls base+2 and its next purchase is base+3. */
      specs.forEach((sp, specIdx) => {
        const lvl        = sp.level ?? 1;
        const specRating = game.sr3e.SR3EActor.karmaSpecTargetRating(rating, lvl);
        const cost = SR3EActorSheet._specCost(specRating, attrRating);
        skillHtml.push(row(`skill:${sk.id}:improvespec:${specIdx}`, `${sk.name} — ${sp.name}`,
          `${rating + lvl} → ${specRating} dice${overSpec(specRating)}`, cost, cost <= karma));
      });
    }

    /* ── Magic (TODO 212's audit, 2026-10-11) ───────────────────────────────────────────────
     * Power Points, learning spells and bonding foci all cost Good Karma, and none was offered here.
     * Initiation and the rest of Magic in the Shadows are TODO 219. */
    const magicHtml = [];
    const awakened  = (attrs.magic?.base ?? attrs.magic?.value ?? 0) > 0 || !!sys.magicType;
    if ((sys.magicType ?? '') === 'Adept') {
      // p.168: "adepts may purchase additional Power Points at a cost of 20 Good Karma Points per Power Point".
      const have = AdeptGeasa.powerPoints({ magic: attrs.magic?.value ?? 0, bought: sys.powerPointsBought,
        forgone: sys.powerPointsForgone, broken: AdeptGeasa.brokenPoints(sys.powerGeasa, attrs.magic?.base ?? 0) });
      const cost = GK.powerPointCost(1);
      // MitS p.24: "Magician adepts may not purchase Power Points with Karma". Offered with the rule named.
      const barred = AdeptGeasa.isMagicianAdept(sys.magicType, actor.items);
      magicHtml.push(row('pp:buy', barred ? 'Power Point ⚠ magician adepts may not (MitS p.24)' : 'Power Point',
        `${have} → ${have + 1}`, cost, cost <= karma));
    }
    if (awakened) {
      // p.180: Karma = the desired Force (less a limit's modifier, p.181) — the Force is asked next.
      for (const sp of actor.items.filter(i => i.type === 'spell').sort((a, b) => a.name.localeCompare(b.name))) {
        const f    = sp.system.force;
        const next = Number.isInteger(f) ? f + 1 : 1;
        magicHtml.push(row(`spell:${sp.id}`, `Spell: ${sp.name}`,
          Number.isInteger(f) ? `Force ${f} → ?` : 'learn at Force ?', GK.spellCost(next), GK.spellCost(next) <= karma));
      }
      // p.190: the Focus Bonding Table. Already bonded foci are not offered; an unpriceable one says why.
      for (const it of actor.items) {
        // A stacked focus's other purposes are bonded one by one, whatever the item is called, each at its own standard cost (MitS p.45, TODO 427).
        (it.system?.focusStack ?? []).forEach((p, i) => {
          if (p.bonded || !(p.force > 0)) return;
          const c = GK.bondingCost(p.kind, p.force);
          if (c !== null) magicHtml.push(row(`focus:${it.id}:fn${i + 1}`, `Bond ${it.name} — ${Foci.KINDS[p.kind]?.label ?? p.kind}`, `stacked purpose, Force ${p.force}`, c, c <= karma));
        });
        const type = GK.focusType(it);
        if (!type || type.key === 'expendable') continue;
        const bonded = it.type === 'melee' ? !!it.system.focusActive : !!it.getFlag('The2ndChumming3e', 'bonded');
        if (bonded) continue;
        // ⚠ Weapons carry no rating, so a weapon focus's Force is usually unknown (found live,
        // 2026-10-11: a Bo Staff focus was never offered). Unknown → offered at Force 1's price, Force asked next.
        const rated = it.type === 'melee' ? null : game.sr3e.ItemRating.itemRating(it);
        const force = GK.focusForce(it, rated);
        const cost  = GK.bondingCost(type.key, force, it.system?.reach ?? 0);
        magicHtml.push(cost === null
          ? row(`focus:${it.id}:ask`, `Bond ${it.name}`, `${type.label}, Force ? — asked next`,
              GK.bondingCost(type.key, 1, it.system?.reach ?? 0), GK.bondingCost(type.key, 1, it.system?.reach ?? 0) <= karma)
          : row(`focus:${it.id}`, `Bond ${it.name}`, `${type.label}, Force ${force}`, cost, cost <= karma));
        // MitS p.45: the FIRST bonding of a newly enchanted focus, on its own table with its own reductions — asked next (TODO 219).
        const fbBase = game.sr3e.SR3ESpiritKarma.firstBondBase(it, force || 1);
        if (fbBase !== null && fbBase > 0) magicHtml.push(row(`fbond:${it.id}`, `First bonding: ${it.name}`,
          `MitS p.45 — Force ${force ?? '?'}, reductions asked next`, fbBase, fbBase <= karma));
      }
      // Initiation (MitS p.58), joining a magical group (p.65) and quickening a sustained spell (p.77) have their own windows;
      // these rows open them, so every Good Karma use is findable here. They write their own ledger lines.
      const magicBase = attrs.magic?.base ?? 0;
      if (Initiation.canInitiate(magicBase)) {
        const next = (sys.initiateGrade ?? 0) + 1;
        const iCost = Initiation.cost(next, { group: true, ordeal: true });
        magicHtml.push(row('launch:initiate', `Initiate to grade ${next}…`,
          `${Initiation.cost(next)} alone; ${iCost} in a group with an ordeal (MitS p.58)`, Initiation.cost(next), iCost <= karma));
        // The group window is the GM's (TODO 378): it admits, and charges the Karma and the dues.
        if (game.user.isGM) magicHtml.push(row('launch:group', 'Join a magical group… (GM window)', 'MitS p.65 — 3 Karma and the first month\'s dues', MagicGroups.JOIN_KARMA, MagicGroups.JOIN_KARMA <= karma));
      }
      if (game.sr3e.SR3EMetamagic.knows(actor, 'quickening')) {
        for (const e of (sys.sustainedSpells ?? []).filter(x => !x.focus && !x.quickened)) {
          const f = Math.max(1, Math.trunc(Number(e.force) || 1));
          magicHtml.push(row(`launch:quicken:${e.id}`, `Quicken ${e.name}…`, `MitS p.77 — Force ${f} to ${2 * f} Karma, once held`, f, f <= karma));
        }
      }
      // Spirits (MitS pp.88, 98, 100, 108-113) — a conjurer's Good Karma.
      if ((sys.magicType ?? '') !== 'Adept' || AdeptGeasa.isMagicianAdept(sys.magicType, actor.items)) {
        magicHtml.push(row('watcher', 'Watcher spirit…', 'MitS p.100 — 1 Karma a week (or 1,000¥ of materials)', 1, 1 <= karma));
        for (const sp of game.sr3e.SR3EConjuring.spirits(actor).filter(x => x.elemental && !x.guard)) {
          const c = GuardSpirits.karma(sp.force);
          magicHtml.push(row(`guard:${sp.id}`, `Bind ${sp.name} as a site guard`, `MitS p.98 — Karma = Force ${sp.force}; no longer counts against Charisma`, c, c <= karma));
        }
        magicHtml.push(row('ally', 'Ally spirit — design or ritual of change…', 'MitS pp.110-112 — the Karma is worked out next', '1+', 1 <= karma));
      }
    }
    // Anyone with Good Karma: a houngan's ritual (MitS p.104), and a gift to a free spirit (p.116) — a mundane pays 3 for 1.
    if (!actor.getFlag('The2ndChumming3e', 'serviteur')) magicHtml.push(row('serviteur', 'Become a serviteur', 'MitS p.104 — a houngan\'s ritual, flat fee', Serviteur.FEE, Serviteur.FEE <= karma));
    if (game.sr3e.SR3ESpiritKarma.freeSpirits().length) magicHtml.push(row('donate', 'Give Good Karma to a free spirit…', 'MitS p.116 — 1:1 magician, 2:1 aspected/adept, 3:1 mundane', '1+', 1 <= karma));

    /* p.245: "New skills can be purchased at a skill rating of 1, by paying a cost of 1 in
     * Good Karma. New skills only cost 1, whether they are Active, Knowledge, or Language
     * Skills." A skill the character does not own has no item to list, so this row opens the
     * skill browser and creates one — the other half of the reported gap in TODO 80. */
    const learnCost = game.sr3e.SR3EActor.karmaNewSkillCost();
    const learnRow  = row('learn:new', '<em>Learn a new skill…</em>', 'browse, at rating 1',
      learnCost, learnCost <= karma);

    let chosen = null;
    let chosenCost = 0;
    let trainChoice = null, trainCost = 0;

    await foundry.applications.api.DialogV2.wait({
      window: { title: `Spend Karma — ${actor.name}` },
      content: `
        <div style="max-height:480px;overflow-y:auto;padding:4px 8px">
          <p style="margin:4px 0 8px;color:var(--sr-gold);font-weight:600">Available karma: ${karma}</p>
          <p style="margin:0 0 8px;font-size:11px;color:var(--sr-muted)">${game.sr3e.GoodKarma.TRAINING_NOTE} Use <em>Training</em> below to roll the test at TN 2 × the rating sought.</p>
          <h4 style="margin:6px 0 4px;color:var(--sr-accent);font-size:12px;text-transform:uppercase;letter-spacing:.05em">Attributes (2 × new rating)</h4>
          <div style="display:flex;flex-direction:column;gap:1px">${attrHtml}</div>
          <h4 style="margin:10px 0 4px;color:var(--sr-accent);font-size:12px;text-transform:uppercase;letter-spacing:.05em">Skills</h4>
          <div style="display:flex;flex-direction:column;gap:1px">
            ${learnRow}
            ${skillHtml.join('') || '<p style="color:var(--sr-muted);font-size:12px">No improvable skills.</p>'}
          </div>
          ${magicHtml.length ? `
          <h4 style="margin:10px 0 4px;color:var(--sr-accent);font-size:12px;text-transform:uppercase;letter-spacing:.05em">Magic</h4>
          <div style="display:flex;flex-direction:column;gap:1px">${magicHtml.join('')}</div>` : ''}
        </div>`,
      buttons: [
        {
          label: 'Spend Karma', action: 'spend', default: true,
          callback: (_e, _b, dlg) => {
            const checked = dlg.element.querySelector('input[name="karma-choice"]:checked');
            if (!checked) return;
            chosen     = checked.value;
            chosenCost = parseInt(checked.dataset.cost) || 0;
          }
        },
        /* SR3 p.245 Training — OFFERED, never required: rolls the learning test for the chosen skill
         * row and spends nothing. The player reopens Spend Karma to buy (TODO 309). */
        {
          label: 'Train first…', action: 'train',
          callback: (_e, _b, dlg) => {
            const c = dlg.element.querySelector('input[name="karma-choice"]:checked');
            trainChoice = c?.value ?? null;
            trainCost   = parseInt(c?.dataset.cost) || 0;
          }
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });

    if (trainChoice) {
      const sk = actor.items.get(trainChoice.split(':')[1]);
      return game.sr3e.SR3ETraining.open(actor, trainChoice,
        { karmaCost: trainCost, isActive: SR3EActorSheet._isActiveSkill(sk?.system?.category) });
    }
    if (!chosen || chosenCost <= 0) return;
    if (chosenCost > karma) { ui.notifications.warn('Not enough karma!'); return; }

    const parts  = chosen.split(':');
    const type   = parts[0];

    if (type === 'learn') {
      const def = await SR3EActorSheet._pickSkillDefinition();
      if (!def) return;                       // cancelled — nothing is charged
      const existing = actor.items.find(i => i.type === 'skill' && i.name === def.name);
      /* ⚠ An existing skill at rating 0 is UNLEARNED, so learning it is legitimate and costs
       * the same flat 1. Only a skill the character can already use is a duplicate. */
      if (existing && (existing.system.rating ?? 0) > 0) {
        ui.notifications.warn(`${def.name} is already known at rating ${existing.system.rating}.`);
        return;
      }
      let created = null;
      if (existing) await existing.update({ 'system.rating': 1 });
      else          created = await SR3EActorSheet._createSkillItem(actor, def, 1);
      // The ledger's "why" column (TODO 79) — the spend is recorded either way, but this is what
      // makes it answer "where did that 40 karma go?" a month later. `ledgerRevert` is the GM's ↺ (TODO 212).
      await actor.update({ 'system.karma': karma - chosenCost }, { ledgerReason: `Learned ${def.name}`,
        ledgerRevert: existing
          ? { items: [{ id: existing.id, name: existing.name, update: { 'system.rating': 0 } }] }
          : created?.id ? { deleteItems: [{ id: created.id, name: created.name }] } : null });
      ui.notifications.info(`${def.name} learned at rating 1 (${chosenCost} karma spent).`);
      return;
    }

    if (type === 'attr') {
      const key  = parts[1];
      const cur  = attrs[key]?.base ?? 0;
      await actor.update({ [`system.attributes.${key}.base`]: cur + 1, 'system.karma': karma - chosenCost },
        { ledgerReason: `${key[0].toUpperCase()}${key.slice(1)} ${cur} → ${cur + 1}`,
          ledgerRevert: { actor: { [`system.attributes.${key}.base`]: cur } } });
      ui.notifications.info(`${actor.name}: ${key} raised to ${cur + 1} (${chosenCost} karma spent).`);
      return;
    }

    // An adept's Power Point · SR3 p.168, 20 Good Karma each.
    if (type === 'pp') {
      if (AdeptGeasa.isMagicianAdept(sys.magicType, actor.items) && !await foundry.applications.api.DialogV2.confirm({
        window: { title: 'Magician adept' },
        content: '<p>MitS p.24: a magician adept may not buy Power Points with Karma. Buy one anyway (GM\'s call)?</p>',
      })) return;
      const had = sys.powerPointsBought ?? 0;
      await actor.update({ 'system.powerPointsBought': had + 1, 'system.karma': karma - chosenCost },
        { ledgerReason: `Power Point (${had + 1} bought)`,
          ledgerRevert: { actor: { 'system.powerPointsBought': had } } });
      ui.notifications.info(`${actor.name}: a Power Point bought (${chosenCost} karma spent).`);
      return;
    }

    /* Magic in the Shadows' Good Karma uses (TODO 219) — `SR3ESpiritKarma` asks what each needs, charges it with a ledger line and ↺,
     * and posts what the table must now do. Initiation, groups and quickening open the windows that already charge for themselves. */
    if (type === 'launch') {
      if (parts[1] === 'initiate') return SR3EInitiation.initiate(actor);
      if (parts[1] === 'group')    return game.sr3e.SR3EMagicGroups.open();
      if (parts[1] === 'quicken')  return game.sr3e.SR3EMetamagic.openQuicken(actor, parts[2]);
    }
    if (type === 'watcher')   return game.sr3e.SR3ESpiritKarma.watcher(actor);
    if (type === 'guard')     return game.sr3e.SR3ESpiritKarma.guard(actor, actorFrom(parts[1]));
    if (type === 'serviteur') return game.sr3e.SR3ESpiritKarma.serviteur(actor);
    if (type === 'ally')      return game.sr3e.SR3ESpiritKarma.ally(actor);
    if (type === 'donate')    return game.sr3e.SR3ESpiritKarma.donate(actor);
    if (type === 'fbond') {
      const fc = actor.items.get(parts[1]);
      return fc ? game.sr3e.SR3ESpiritKarma.firstBond(actor, fc) : undefined;
    }

    /* Learning a spell · SR3 p.180 (TODO 229, 382) — dialog, roll and charge live in SR3ESpellLearning. */
    if (type === 'spell') {
      const spell = actor.items.get(parts[1]);
      return spell ? SR3ESpellLearning.open(actor, spell) : undefined;
    }

    /* Bonding a focus · SR3 p.190, the Focus Bonding Table. A weapon focus is a melee item flagged
     * `isFocus`, bonded = `focusActive`; any other focus is gear, bonded = a system flag. */
    if (type === 'focus') {
      const focus = actor.items.get(parts[1]);
      if (!focus) return;
      const isMelee = focus.type === 'melee';
      let cost = chosenCost, forceNote = '';
      if (/^fn\d+$/.test(parts[2] ?? '')) {   // one purpose of a stacked focus (MitS p.45, TODO 427)
        const n = Number(parts[2].slice(2));
        const before = foundry.utils.deepClone(focus.system.focusStack ?? []);
        const list = foundry.utils.deepClone(before);
        if (!list[n - 1]) return;
        const c = GK.bondingCost(list[n - 1].kind, list[n - 1].force) ?? 0;
        if (c > karma) { ui.notifications.warn(`Not enough karma — that purpose costs ${c}.`); return; }
        list[n - 1].bonded = true;
        await focus.update({ 'system.focusStack': list });
        await actor.update({ 'system.karma': karma - c }, { ledgerReason: `Bonded ${focus.name} (stacked purpose ${n + 1})`,
          ledgerRevert: { items: [{ id: focus.id, name: focus.name, update: { 'system.focusStack': before } }] } });
        ui.notifications.info(`${focus.name}: purpose bonded (${c} karma spent).`);
        return;
      }
      if (parts[2] === 'ask') {
        let force = null;
        await foundry.applications.api.DialogV2.wait({
          window: { title: `Bond a focus — ${focus.name}` },
          content: `<div style="padding:8px;font-size:12px;display:flex;flex-direction:column;gap:6px">
            <label>Force <input type="number" id="fc-force" value="1" min="1" style="width:50px"/></label>
            <div style="color:var(--sr-muted)">${GK.focusType(focus)?.label ?? 'Focus'}: Karma from the Focus Bonding Table (SR3 p.190). You have ${karma}.</div></div>`,
          buttons: [
            { label: 'Bond', action: 'bond', default: true, callback: (_e, _b, d) => { force = Math.max(1, parseInt(d.element.querySelector('#fc-force')?.value) || 1); } },
            { label: 'Cancel', action: 'cancel' },
          ],
        });
        if (!force) return;
        cost = GK.bondingCost(GK.focusType(focus)?.key, force, focus.system?.reach ?? 0) ?? 0;
        if (cost > karma) { ui.notifications.warn(`Not enough karma — Force ${force} costs ${cost}.`); return; }
        forceNote = ` at Force ${force}`;
      }
      const was     = isMelee ? !!focus.system.focusActive : !!focus.getFlag('The2ndChumming3e', 'bonded');
      if (isMelee) await focus.update({ 'system.focusActive': true });
      else         await focus.setFlag('The2ndChumming3e', 'bonded', true);
      await actor.update({ 'system.karma': karma - cost },
        { ledgerReason: `Bonded ${focus.name}${forceNote}`,
          ledgerRevert: { items: [{ id: focus.id, name: focus.name,
            update: isMelee ? { 'system.focusActive': was } : { 'flags.The2ndChumming3e.bonded': was } }] } });
      ui.notifications.info(`${focus.name} bonded (${cost} karma spent).`);
      return;
    }

    if (type === 'skill') {
      const skillId = parts[1];
      const action  = parts[2];
      const skill   = actor.items.get(skillId);
      if (!skill) return;
      // What the GM's ↺ puts back (TODO 212): this skill's rating and specialisations as they were.
      const undoSkill = { items: [{ id: skill.id, name: skill.name, update: {
        'system.rating': skill.system.rating ?? 0,
        'system.specialisations': foundry.utils.deepClone(skill.system.specialisations ?? []) } }] };

      if (action === 'learn') {
        // p.245: a new skill is purchased AT rating 1 for a flat 1 karma.
        await skill.update({ 'system.rating': 1 });
        await actor.update({ 'system.karma': karma - chosenCost }, { ledgerReason: `Learned ${skill.name}`, ledgerRevert: undoSkill });
        ui.notifications.info(`${skill.name} learned at rating 1 (${chosenCost} karma spent).`);

      } else if (action === 'rating') {
        const newRating = (skill.system.rating ?? 0) + 1;
        await skill.update({ 'system.rating': newRating });
        await actor.update({ 'system.karma': karma - chosenCost },
          { ledgerReason: `${skill.name} → ${newRating}`, ledgerRevert: undoSkill });
        ui.notifications.info(`${skill.name} raised to ${newRating} (${chosenCost} karma spent).`);

      } else if (action === 'addspec') {
        const predefined    = getSpecializationsForSkill(skill.system.category, skill.system.skillName);
        const fixedOptions  = predefined.filter(s => !s.endsWith('->'));
        const existingNames = new Set((skill.system.specialisations ?? []).map(sp => sp.name));
        const available     = fixedOptions.filter(s => !existingNames.has(s));

        let specName = null;
        await foundry.applications.api.DialogV2.wait({
          window: { title: `New Specialisation — ${skill.name}` },
          content: `
            <div style="padding:8px;display:flex;flex-direction:column;gap:6px">
              ${available.length > 0 ? `
                <label>From list:
                  <select id="spec-select" style="margin-left:8px">
                    <option value="">— or type a custom name below —</option>
                    ${available.map(s => `<option value="${s}">${s}</option>`).join('')}
                  </select>
                </label>` : ''}
              <label>${available.length > 0 ? 'Custom:' : 'Name:'}
                <input type="text" id="new-spec-name" style="width:180px;margin-left:8px"
                       ${available.length === 0 ? 'autofocus' : ''}
                       placeholder="${available.length > 0 ? 'Leave blank if selecting above' : 'Specialisation name'}"/>
              </label>
            </div>`,
          buttons: [
            {
              label: 'Add', action: 'add', default: true,
              callback: (_e, _b, dlg) => {
                const sel    = dlg.element.querySelector('#spec-select')?.value?.trim() ?? '';
                const custom = dlg.element.querySelector('#new-spec-name')?.value?.trim() ?? '';
                specName = sel || custom;
              }
            },
            { label: 'Cancel', action: 'cancel' },
          ],
        });
        if (!specName) return;
        const specs = [...(skill.system.specialisations ?? [])];
        specs.push({ name: specName, level: 1 });
        await skill.update({ 'system.specialisations': specs });
        await actor.update({ 'system.karma': karma - chosenCost },
          { ledgerReason: `${skill.name}: "${specName}"`, ledgerRevert: undoSkill });
        ui.notifications.info(`${skill.name}: "${specName}" added (${chosenCost} karma spent).`);

      } else if (action === 'improvespec') {
        const specIdx = parseInt(parts[3]);
        const specs   = [...(skill.system.specialisations ?? [])];
        if (isNaN(specIdx) || specIdx < 0 || specIdx >= specs.length) return;
        const specName = specs[specIdx].name;
        // ⚠ Increment, never assign 2 — p.245 puts no ceiling on a specialisation.
        const newLevel = (specs[specIdx].level ?? 1) + 1;
        specs[specIdx] = { ...specs[specIdx], level: newLevel };
        await skill.update({ 'system.specialisations': specs });
        await actor.update({ 'system.karma': karma - chosenCost },
          { ledgerReason: `${skill.name} "${specName}" → +${newLevel}`, ledgerRevert: undoSkill });
        ui.notifications.info(
          `${skill.name} "${specName}" raised to ${(skill.system.rating ?? 0) + newLevel} dice `
          + `(${chosenCost} karma spent).`);
      }
    }
  }
}
