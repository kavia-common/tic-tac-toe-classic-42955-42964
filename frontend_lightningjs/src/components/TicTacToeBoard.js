import Blits from '@lightningjs/blits'

/* eslint-disable no-undef */
/**
 * $shader is injected by Lightning/Blits at runtime for use in templates.
 * Declare it here to satisfy eslint without changing runtime behavior.
 */
/* global $shader */
/* eslint-enable no-undef */

/**
 * Ocean Professional Theme Colors
 */
const THEME = {
  primary: '#2563EB', // Blue
  secondary: '#F59E0B', // Amber, also used as success accent
  success: '#F59E0B',
  error: '#EF4444',
  background: '#f9fafb',
  surface: '#ffffff',
  text: '#111827',
  gridLine: '#cbd5e1', // subtle slate for grid lines
  focus: '#93c5fd', // light focus glow
}

/**
 * Utility to compute winner info
 * @param {Array<'X'|'O'|''>} cells
 * @returns {{winner: 'X'|'O'|null, line: number[]|null, draw: boolean}}
 */
function evaluate(cells) {
  const lines = [
    [0, 1, 2], // rows
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6], // cols
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8], // diags
    [2, 4, 6],
  ]

  for (const L of lines) {
    const [a, b, c] = L
    if (cells[a] && cells[a] === cells[b] && cells[a] === cells[c]) {
      return { winner: cells[a], line: L, draw: false }
    }
  }

  const draw = cells.every((c) => c !== '')
  return { winner: null, line: null, draw }
}

export default Blits.Component('TicTacToeBoard', {
  /**
   * Public props
   */
  props: ['onGameOver'],

  /**
   * Component state
   */
  state() {
    return {
      // Board cells, 0..8
      cells: Array(9).fill(''),
      // Current player token
      current: 'X',
      // Winner
      winner: null,
      // Draw flag
      isDraw: false,
      // Winning line array of indices
      winningLine: null,
      // Focused cell index for keyboard/remote nav
      focusIndex: 4,
      // Lock after game over
      locked: false,

      // UI theming
      theme: THEME,

      // Subtle animation states
      surfaceAlpha: 0,
      surfaceScale: 0.98,
      statusAlpha: 0,
      gridGlow: 0,
      // Restart button focus
      restartFocused: false,
    }
  },

  /**
   * Template: status bar, board grid, and controls.
   * Uses transitions and effects for modern/retro subtle flair.
   */
  template: `
    <Element w="1920" h="1080" color="$theme.background">
      <!-- Center column holder -->
      <Element :x="1920/2" :y="1080/2" mount="{x: 0.5, y: 0.5}">
        <!-- Status Surface -->
        <Element
          w="820"
          h="120"
          mount="{x: 0.5}"
          :x="0"
          y="-340"
          :alpha.transition="{value: $statusAlpha, duration: 300}"
          :effects="[$shader('radius', {radius: 16}), $shader('shadow', {color: '#00000055', blur: 16, spread: 0, x: 0, y: 8})]"
          :color="{top: '#ffffff', bottom: '#f3f4f6'}"
        >
          <Text
            :content="$statusText"
            color="$theme.text"
            size="48"
            mount="{x:0.5,y:0.5}"
            :x="410"
            :y="60"
          />
        </Element>

        <!-- Board Surface -->
        <Element
          w="820"
          h="820"
          mount="{x: 0.5}"
          :x="0"
          y="-20"
          :alpha.transition="{value: $surfaceAlpha, duration: 350}"
          :scale.transition="{value: $surfaceScale, duration: 350, easing: 'ease-in-out'}"
          :effects="[$shader('radius', {radius: 24}), $shader('shadow', {color: '#00000055', blur: 28, spread: 0, x: 0, y: 16})]"
          :color="{top: '#ffffff', bottom: '#eef2ff'}"
        >
          <!-- Grid background lines -->
          <Element w="820" h="820">
            <!-- Vertical lines -->
            <Element x="273" y="40" w="4" h="740" :color="$gridColor" :alpha.transition="{value: $gridAlpha, duration: 400}" />
            <Element x="543" y="40" w="4" h="740" :color="$gridColor" :alpha.transition="{value: $gridAlpha, duration: 400}" />
            <!-- Horizontal lines -->
            <Element x="40" y="273" w="740" h="4" :color="$gridColor" :alpha.transition="{value: $gridAlpha, duration: 400}" />
            <Element x="40" y="543" w="740" h="4" :color="$gridColor" :alpha.transition="{value: $gridAlpha, duration: 400}" />
          </Element>

          <!-- Cells -->
          <Element
            :for="(cell, i) in $cells"
            :key="$i"
            :x="($i % 3) * 273 + 40 + (($i % 3) * 2)"
            :y="Math.floor($i / 3) * 273 + 40 + (Math.floor($i/3) * 2)"
            w="240"
            h="240"
            :color="$cellBg($i)"
            :effects="$cellEffects($i)"
            @enter="$onPress($i)"
          >
            <!-- Token text -->
            <Text
              :content="$cells[$i]"
              :alpha.transition="{value: $cells[$i] ? 1 : 0, duration: 180}"
              size="140"
              mount="{x:0.5,y:0.5}"
              :x="120"
              :y="120"
              :color="$cells[$i] === 'X' ? $theme.primary : $theme.secondary"
            />
          </Element>
        </Element>

        <!-- Controls -->
        <Element
          w="300"
          h="80"
          mount="{x:0.5}"
          :x="0"
          y="400"
          :effects="[$shader('radius', {radius: 16}), $shader('shadow', {color: '#00000033', blur: 14, spread: 0, x: 0, y: 8})]"
          :color="$restartBg"
          @enter="$restart"
        >
          <Text
            content="Restart"
            size="42"
            color="#ffffff"
            mount="{x:0.5,y:0.5}"
            :x="150"
            :y="40"
          />
        </Element>
      </Element>
    </Element>
  `,

  /**
   * Computed-like helpers via methods returning reactive values.
   */
  methods: {
    // PUBLIC_INTERFACE
    status() {
      /** This is a public function that returns the current status text. */
      if (this.winner) return `Winner: ${this.winner} 🎉`
      if (this.isDraw) return `It's a draw 🤝`
      return `Turn: ${this.current}`
    },

    cellBg(i) {
      // Focus and win highlight styling
      const isWinning = this.winningLine && this.winningLine.includes(i)
      const isFocused = !this.locked && this.focusIndex === i && !this.restartFocused

      if (isWinning) {
        return { top: '#fff7ed', bottom: '#fde68a' } // warm glow for winning cells
      }

      if (isFocused) {
        return { top: '#e0f2fe', bottom: '#bfdbfe' } // focus glow
      }

      return this.theme.surface
    },

    cellEffects(i) {
      const arr = [$shader('radius', { radius: 20 })]
      const isFocused = !this.locked && this.focusIndex === i && !this.restartFocused
      if (isFocused) {
        arr.push($shader('shadow', { color: '#2563EB55', blur: 18, spread: 0, x: 0, y: 10 }))
      }
      if (this.winningLine && this.winningLine.includes(i)) {
        arr.push($shader('shadow', { color: '#F59E0B88', blur: 24, spread: 0, x: 0, y: 12 }))
      }
      return arr
    },

    // INTERNAL: press handler
    onPress(i) {
      if (this.locked) return
      if (this.cells[i] !== '') return

      this.$set(() => {
        this.cells[i] = this.current
      })

      const { winner, line, draw } = evaluate(this.cells)
      if (winner) {
        this.winningLine = line
        this.winner = winner
        this.locked = true
        this.$animateWin(line)
        if (typeof this.onGameOver === 'function') this.onGameOver({ winner })
        return
      }

      if (draw) {
        this.isDraw = true
        this.locked = true
        if (typeof this.onGameOver === 'function') this.onGameOver({ draw: true })
        return
      }

      this.current = this.current === 'X' ? 'O' : 'X'
    },

    // Subtle animation when a win occurs
    $animateWin() {
      // pulse surface scale slightly
      this.surfaceScale = 1.02
      this.$setTimeout(() => {
        this.surfaceScale = 1
      }, 300)
    },

    // PUBLIC_INTERFACE
    restart() {
      /** This is a public function to reset the game state. */
      this.cells = Array(9).fill('')
      this.current = 'X'
      this.winner = null
      this.isDraw = false
      this.winningLine = null
      this.locked = false
      this.focusIndex = 4
      this.restartFocused = false
      this.surfaceScale = 0.98
      this.gridGlow = 0
    },
  },

  /**
   * Lifecycle hooks
   */
  hooks: {
    ready() {
      // Intro animation
      this.surfaceAlpha = 1
      this.statusAlpha = 1
      this.gridGlow = 1
      this.surfaceScale = 1
    },
  },

  /**
   * Reactive getters for template bindings
   */
  computed: {
    // PUBLIC_INTERFACE
    statusText() {
      /** This is a public computed getter for status text. */
      return this.status()
    },
    // PUBLIC_INTERFACE
    gridColor() {
      /** This is a public computed getter for grid line color. */
      return this.theme.gridLine
    },
    // PUBLIC_INTERFACE
    gridAlpha() {
      /** This is a public computed getter for grid line alpha. */
      return 0.8
    },
    // PUBLIC_INTERFACE
    restartBg() {
      /** This is a public computed getter for restart button background, reflecting focus. */
      if (this.restartFocused) {
        return { top: '#1d4ed8', bottom: '#2563eb' }
      }
      return { top: '#3b82f6', bottom: '#2563eb' }
    },
  },

  /**
   * Input handlers for keyboard/remote. Arrow keys to move focus over grid cells.
   * Enter to select a cell or activate restart when focused.
   * Back toggles focus to restart when game over.
   */
  input: {
    left() {
      if (this.restartFocused) return
      if (this.locked) return
      const col = this.focusIndex % 3
      if (col > 0) this.focusIndex -= 1
    },
    right() {
      if (this.restartFocused) return
      if (this.locked) return
      const col = this.focusIndex % 3
      if (col < 2) this.focusIndex += 1
    },
    up() {
      if (this.restartFocused) {
        this.restartFocused = false
        return
      }
      if (this.locked) return
      const row = Math.floor(this.focusIndex / 3)
      if (row > 0) this.focusIndex -= 3
    },
    down() {
      if (this.locked && !this.restartFocused) {
        // After game over, allow focusing restart with down
        this.restartFocused = true
        return
      }
      if (this.restartFocused) return
      const row = Math.floor(this.focusIndex / 3)
      if (row < 2) this.focusIndex += 3
    },
    enter() {
      if (this.restartFocused) {
        this.restart()
        return
      }
      this.onPress(this.focusIndex)
    },
    back() {
      // Toggle focus to restart if game is over
      if (this.locked) {
        this.restartFocused = !this.restartFocused
      } else {
        // bubble if not handled
        if (this.parent && this.parent.focus) this.parent.focus()
      }
    },
  },
})
