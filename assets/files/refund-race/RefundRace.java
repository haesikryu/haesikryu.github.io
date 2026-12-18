import java.util.concurrent.*;
import javax.sql.DataSource;
import org.springframework.context.annotation.*;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.*;
import org.springframework.transaction.annotation.*;
import org.springframework.transaction.support.TransactionSynchronizationManager;

// 로컬 실험 전용. 실제 결제 대신 DB에 적재된 환불 지시 건수와 금액을 검증한다.
@Configuration(proxyBeanMethods = false)
@EnableTransactionManagement
public class RefundRace {
    @Bean DataSource dataSource() {
        return new DriverManagerDataSource(
            "jdbc:h2:mem:refund;DB_CLOSE_DELAY=-1;LOCK_TIMEOUT=5000", "sa", "");
    }

    @Bean DataSourceTransactionManager transactionManager(DataSource ds) {
        return new DataSourceTransactionManager(ds);
    }

    @Bean JdbcTemplate jdbc(DataSource ds) { return new JdbcTemplate(ds); }
    @Bean RefundService service(JdbcTemplate db) { return new RefundService(db); }

    enum Rule { ORDER, CHECK, CLAIM }

    public static class RefundService {
        private final JdbcTemplate db;
        public RefundService(JdbcTemplate db) { this.db = db; }

        @Transactional(isolation = Isolation.READ_COMMITTED)
        public void request(int orderId, Rule rule, CyclicBarrier gate) throws Exception {
            if (!TransactionSynchronizationManager.isActualTransactionActive())
                throw new IllegalStateException("Spring transaction required");

            int id = db.queryForObject(
                "select correction_id from order_line where order_id = ?", Integer.class, orderId);

            if (rule == Rule.CLAIM) {
                if (gate != null) gate.await(5, TimeUnit.SECONDS);
                int changed = db.update("""
                    update correction set state = 'PENDING'
                    where id = ? and state = 'READY'
                    """, id);
                if (changed == 0) return;
            } else {
                int count = rule == Rule.ORDER
                    ? db.queryForObject("select count(*) from instruction where order_id = ?",
                                        Integer.class, orderId)
                    : db.queryForObject("select count(*) from instruction where correction_id = ?",
                                        Integer.class, id);
                if (count > 0) return;
                // 서로의 INSERT를 보지 못하도록 양쪽 SELECT가 끝난 시점에 만난다.
                if (gate != null) gate.await(5, TimeUnit.SECONDS);
            }

            // 어떤 주문에서 버튼을 눌렀든 실제 환불할 결제와 금액은 정산 시 확정됐다.
            db.update("""
                insert into instruction(order_id, correction_id, payment_id, amount)
                select ?, id, payment_id, amount from correction where id = ?
                """, orderId, id);
        }
    }

    static void run(JdbcTemplate db, RefundService service, Rule rule, int a, int b,
                    boolean parallel, int expected) throws Exception {
        db.update("delete from instruction");
        db.update("update correction set state = 'READY'");
        if (!parallel) {
            service.request(a, rule, null);
            service.request(b, rule, null);
        } else {
            var gate = new CyclicBarrier(2);
            try (var pool = Executors.newFixedThreadPool(2)) {
                Future<Void> first = pool.submit(() -> { service.request(a, rule, gate); return null; });
                Future<Void> second = pool.submit(() -> { service.request(b, rule, gate); return null; });
                first.get(15, TimeUnit.SECONDS);
                second.get(15, TimeUnit.SECONDS);
            }
        }
        int count = db.queryForObject("select count(*) from instruction", Integer.class);
        int total = db.queryForObject("select coalesce(sum(amount), 0) from instruction", Integer.class);
        System.out.printf(java.util.Locale.ROOT, "%s %d/%d %s -> %d건 %,d원%n", rule, a, b,
                          parallel ? "동시" : "순차", count, total);
        if (count != expected || total != expected * 3000)
            throw new AssertionError("Unexpected refund result");
        if (rule == Rule.CLAIM && db.queryForObject("""
            select count(distinct i.correction_id) from instruction i
            join correction c on c.id = i.correction_id
            where c.state = 'PENDING' and i.payment_id = c.payment_id
            """, Integer.class) != expected)
            throw new AssertionError("Incorrect target payment or correction");
    }

    public static void main(String[] args) throws Exception {
        try (var ctx = new AnnotationConfigApplicationContext(RefundRace.class)) {
            var db = ctx.getBean(JdbcTemplate.class);
            var service = ctx.getBean(RefundService.class);
            db.execute("""
                create table correction(
                    id int primary key, payment_id varchar(30) not null,
                    amount int not null, state varchar(12) not null)
                """);
            db.execute("""
                create table order_line(
                    order_id int primary key, correction_id int not null references correction(id))
                """);
            db.execute("""
                create table instruction(
                    id bigint generated always as identity primary key,
                    order_id int not null, correction_id int not null,
                    payment_id varchar(30) not null, amount int not null)
                """);
            db.update("insert into correction values (7,'PAY-102',3000,'READY'), (8,'PAY-202',3000,'READY')");
            db.update("insert into order_line values (101,7),(102,7),(201,8),(202,8)");

            run(db, service, Rule.ORDER, 101, 101, false, 1);
            run(db, service, Rule.ORDER, 101, 101, true,  2);
            run(db, service, Rule.ORDER, 101, 102, false, 2);
            run(db, service, Rule.CHECK, 101, 102, false, 1);
            run(db, service, Rule.CHECK, 101, 102, true,  2);

            // 개선안에서만 적용한다. 중복 INSERT 예외를 무시하지 않으므로 실제로 한 건만 통과해야 한다.
            db.update("delete from instruction");
            db.execute("alter table instruction add constraint one_per_correction unique(correction_id)");
            run(db, service, Rule.CLAIM, 101, 102, true,  1);
            run(db, service, Rule.CLAIM, 101, 101, true,  1);
            run(db, service, Rule.CLAIM, 101, 201, true,  2);

            // 실패 주입용 실험. 7번 지시를 남겨 둔 채 상태만 되돌려 INSERT 충돌을 유도한다.
            db.update("update correction set state = 'READY' where id = 7");
            try {
                service.request(102, Rule.CLAIM, null);
                throw new AssertionError("Expected duplicate key");
            } catch (DuplicateKeyException expected) {
                String state = db.queryForObject("select state from correction where id = 7", String.class);
                if (!"READY".equals(state)) throw new AssertionError("UPDATE did not roll back");
                System.out.println("ROLLBACK -> READY");
            }
        }
    }
}
