import Blits from '@lightningjs/blits'
import TicTacToeBoard from '../components/TicTacToeBoard.js'

export default Blits.Component('Home', {
  components: {
    TicTacToeBoard,
  },
  template: `
    <Element w="1920" h="1080" color="#f9fafb">
      <!-- Ocean gradient header bar with subtle retro accent -->
      <Element w="1920" h="120" color="{top:'#2563EB', bottom:'#1d4ed8'}" :effects="[$shader('shadow',{color:'#00000044', blur: 16, x:0, y:10})]">
        <Text content="Tic Tac Toe" size="64" color="#ffffff" mount="{x:0.5,y:0.5}" :x="960" :y="60" />
      </Element>

      <TicTacToeBoard ref="board" />
    </Element>
  `,
  state() {
    return {}
  },
  methods: {
    // PUBLIC_INTERFACE
    onGameOver(payload) {
      /** This is a public function receiving game over callback; reserved for future UX hooks. */
      // No-op; could play sound or show dialog later
      return payload
    },
  },
})
